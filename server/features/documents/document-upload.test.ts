/**
 * @description Cobre validação e rejeições de upload de versão de documento.
 * @see server/features/documents/document-upload.ts
 */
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
  base64Data: Buffer.from("conteudo").toString("base64"), userId: 7,
};
const documentRecord = {
  id: "doc-1", familyId: "fam-1", entityType: "PESSOA",
  entityId: "p-1", category: "RG", currentVersion: 2,
};

describe("storeDocumentVersion — validações", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    dependentMocks.assertIrpfUploadAllowed.mockResolvedValue(undefined);
    repositoryMocks.getDocumentRecord.mockResolvedValue(documentRecord);
  });

  it("rejeita tipo de arquivo fora da lista permitida", async () => {
    await expect(storeDocumentVersion({ ...baseInput, mimeType: "application/zip" })).rejects.toThrow("Tipo de arquivo não permitido.");
    expect(repositoryMocks.getDocumentRecord).not.toHaveBeenCalled();
  });

  it("rejeita quando o documento não existe", async () => {
    repositoryMocks.getDocumentRecord.mockResolvedValue(null);
    await expect(storeDocumentVersion(baseInput)).rejects.toThrow("Documento não encontrado.");
    expect(storageMocks.storagePut).not.toHaveBeenCalled();
  });

  it("rejeita conteúdo vazio ou acima de 5 MB", async () => {
    await expect(storeDocumentVersion({ ...baseInput, base64Data: "" })).rejects.toThrow("Arquivo inválido ou maior que 5 MB.");
    const oversized = Buffer.alloc(5 * 1024 * 1024 + 1).toString("base64");
    await expect(storeDocumentVersion({ ...baseInput, base64Data: oversized })).rejects.toThrow("Arquivo inválido ou maior que 5 MB.");
    expect(storageMocks.storagePut).not.toHaveBeenCalled();
  });

  it("bloqueia o upload quando o IRPF é de um dependente", async () => {
    dependentMocks.assertIrpfUploadAllowed.mockRejectedValue(
      new Error("O IRPF do dependente herda o IRPF do titular — upload bloqueado.")
    );
    await expect(storeDocumentVersion(baseInput)).rejects.toThrow("upload bloqueado");
    expect(storageMocks.storagePut).not.toHaveBeenCalled();
    expect(dependentMocks.syncDependentIrpfStatus).not.toHaveBeenCalled();
  });
});
