/**
 * @description Cobre gravação no storage, versionamento e efeitos colaterais do upload.
 * @see server/features/documents/document-upload.ts
 */
import { createHash } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idsMocks = vi.hoisted(() => ({ createId: vi.fn() }));
const storageMocks = vi.hoisted(() => ({ storagePut: vi.fn() }));
const folderMocks = vi.hoisted(() => ({ resolveFamilyStorageFolder: vi.fn() }));
const coupleMocks = vi.hoisted(() => ({ releaseSpouseCoupleDocs: vi.fn() }));
const repositoryMocks = vi.hoisted(() => ({ getDocumentRecord: vi.fn() }));
const dependentMocks = vi.hoisted(() => ({
  assertIrpfUploadAllowed: vi.fn(),
  syncDependentIrpfStatus: vi.fn(),
}));

vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idsMocks);
vi.mock("../../storage", () => storageMocks);
vi.mock("../../lib/family-storage-path", () => folderMocks);
vi.mock("./couple-docs", () => coupleMocks);
vi.mock("./document-repository", () => repositoryMocks);
vi.mock("./dependent-irpf", () => dependentMocks);

import { storeDocumentVersion } from "./document-upload";

const baseInput = {
  documentId: "doc-1", fileName: "rg.pdf", mimeType: "application/pdf",
  base64Data: Buffer.from("%PDF-1.4\nconteudo").toString("base64"), userId: 7,
};
const documentRecord = {
  id: "doc-1", familyId: "fam-1", entityType: "PESSOA",
  entityId: "p-1", category: "RG", currentVersion: 2,
};

function fakeTx() {
  const insertValues = vi.fn(async () => undefined);
  const set = vi.fn(() => ({ where: vi.fn(async () => undefined) }));
  const update = vi.fn(() => ({ set }));
  const insert = vi.fn(() => ({ values: insertValues }));
  const select = vi.fn().mockReturnValue({
    from: vi.fn().mockReturnValue({
      where: vi.fn().mockReturnValue({ limit: vi.fn().mockResolvedValue([{ currentVersion: 2 }]) }),
    }),
  });
  const execute = vi.fn().mockResolvedValue([{ acquired: true }]);
  const tx = { insert, update, select, execute };
  const transaction = vi.fn(async (operation: (innerTx: typeof tx) => Promise<unknown>) => operation(tx));
  return { db: { transaction, execute }, insertValues, set, transaction };
}

describe("storeDocumentVersion — gravação", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    idsMocks.createId.mockReturnValue("ver-1");
    folderMocks.resolveFamilyStorageFolder.mockResolvedValue("11122233344");
    storageMocks.storagePut.mockResolvedValue({ key: "11122233344/doc-1/v3/rg.pdf" });
    coupleMocks.releaseSpouseCoupleDocs.mockResolvedValue(undefined);
    dependentMocks.assertIrpfUploadAllowed.mockResolvedValue(undefined);
    dependentMocks.syncDependentIrpfStatus.mockResolvedValue(1);
    repositoryMocks.getDocumentRecord.mockResolvedValue(documentRecord);
  });

  it("grava a versão no storage, incrementa o documento e libera os docs do casal", async () => {
    const { db, insertValues, set, transaction } = fakeTx();
    databaseMocks.requireDatabase.mockResolvedValue(db);
    storageMocks.storagePut.mockResolvedValue({ key: "11122233344/doc-1/v3/rg.pdf", url: "/api/local-storage/..." });
    const bytes = Buffer.from("%PDF-1.4\nconteudo");
    const result = await storeDocumentVersion(baseInput);

    expect(result).toEqual({
      versionNumber: 3, sha256: createHash("sha256").update(bytes).digest("hex"),
      storageKey: "11122233344/doc-1/v3/rg.pdf",
    });
    expect(folderMocks.resolveFamilyStorageFolder).toHaveBeenCalledWith("fam-1");
    expect(storageMocks.storagePut).toHaveBeenCalledWith("11122233344/doc-1/v3/rg.pdf", bytes, "application/pdf");
    expect(transaction).toHaveBeenCalledTimes(1);
    expect(insertValues).toHaveBeenCalledWith(expect.objectContaining({
      id: "ver-1", documentId: "doc-1", versionNumber: 3, originalName: "rg.pdf", uploadedBy: "7",
    }));
    expect(set.mock.calls[0][0]).toEqual({ currentVersion: 3, status: "RECEBIDO_EM_ANALISE", rejectionReason: null });
    expect(coupleMocks.releaseSpouseCoupleDocs).toHaveBeenCalledWith({ familyId: "fam-1", entityType: "PESSOA", entityId: "p-1", category: "RG" });
    expect(dependentMocks.assertIrpfUploadAllowed).toHaveBeenCalledWith(documentRecord);
    expect(dependentMocks.syncDependentIrpfStatus).not.toHaveBeenCalled();
  });

  it("sincroniza o IRPF dos dependentes após enviar o IRPF do titular", async () => {
    repositoryMocks.getDocumentRecord.mockResolvedValue({ ...documentRecord, category: "IRPF" });
    databaseMocks.requireDatabase.mockResolvedValue(fakeTx().db);
    await storeDocumentVersion(baseInput);
    expect(dependentMocks.syncDependentIrpfStatus).toHaveBeenCalledWith("fam-1");
    expect(coupleMocks.releaseSpouseCoupleDocs).toHaveBeenCalledWith(expect.objectContaining({ category: "IRPF" }));
  });
});
