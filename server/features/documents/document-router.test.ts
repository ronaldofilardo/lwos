/**
 * @description Leitura, criação e requisitos no documentRouter.
 * @see server/features/documents/document-router.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const repositoryMocks = vi.hoisted(() => ({
  findOrCreateDocumentRecord: vi.fn(), setDocumentReferenceDate: vi.fn(),
  getDocumentRecord: vi.fn(), listDocumentRecords: vi.fn(), listVersions: vi.fn(),
}));
const reviewMocks = vi.hoisted(() => ({ dispenseDocumentRecord: vi.fn(), reviewDocumentRecord: vi.fn() }));
const uploadMocks = vi.hoisted(() => ({ storeDocumentVersion: vi.fn() }));
const requirementsMocks = vi.hoisted(() => ({ reconcileFamilyDocumentRequirements: vi.fn() }));
const accessMocks = vi.hoisted(() => ({ assertFamilyAccess: vi.fn() }));
const auditMocks = vi.hoisted(() => ({ recordAudit: vi.fn() }));

vi.mock("./document-repository", () => repositoryMocks);
vi.mock("./document-review", () => reviewMocks);
vi.mock("./document-upload", () => uploadMocks);
vi.mock("./document-requirements", () => requirementsMocks);
vi.mock("../access/family-access", () => accessMocks);
vi.mock("../audit/audit-repository", () => auditMocks);

import { documentRouter } from "./document-router";

const user = { id: 7, role: "SOCIO" };
const document = { id: "doc-1", familyId: "fam-1", status: "PENDENTE" };
const caller = (role = "SOCIO") => documentRouter.createCaller({ req: { ip: "1.1.1.1" } as never, res: {} as never, user: { id: 7, role } } as never);

describe("document-router leitura, criação e requisitos", () => {
  const input = { familyId: "fam-1", entityType: "PESSOA", entityId: "p-1", category: "RG" };
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.assertFamilyAccess.mockResolvedValue(user);
    repositoryMocks.listDocumentRecords.mockResolvedValue([document]);
    repositoryMocks.listVersions.mockResolvedValue([{ versionNumber: 2 }]);
    repositoryMocks.getDocumentRecord.mockResolvedValue(document);
    repositoryMocks.findOrCreateDocumentRecord.mockResolvedValue("doc-9");
    requirementsMocks.reconcileFamilyDocumentRequirements.mockResolvedValue({ created: 4, removed: 1 });
    auditMocks.recordAudit.mockResolvedValue(undefined);
  });

  it("lista documentos da família com verificação de acesso", async () => {
    await expect(caller().list({ familyId: "fam-1" })).resolves.toEqual([document]);
    expect(accessMocks.assertFamilyAccess).toHaveBeenCalledWith(expect.anything(), "fam-1");
  });

  it("lista versões ou devolve vazio quando documento não existe", async () => {
    await expect(caller().versions({ documentId: "doc-1" })).resolves.toEqual([{ versionNumber: 2 }]);
    repositoryMocks.getDocumentRecord.mockResolvedValue(null);
    await expect(caller().versions({ documentId: "sumido" })).resolves.toEqual([]);
    expect(repositoryMocks.listVersions).toHaveBeenCalledTimes(1);
  });

  it("cria o documento e gera requisitos para equipe (bloqueia cliente)", async () => {
    await expect(caller().create(input as never)).resolves.toEqual({ documentId: "doc-9" });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "DOCUMENTO_CRIADO", entityId: "doc-9" }));
    await expect(caller("CLIENTE").create(input as never)).rejects.toThrow("Permissão insuficiente.");

    await expect(caller().generateRequirements({ familyId: "fam-1" })).resolves.toEqual({ created: 4, removed: 1 });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "REQUISITOS_DOCUMENTAIS_GERADOS", metadata: { created: 4, removed: 1 } }));
    await expect(caller("CLIENTE").generateRequirements({ familyId: "fam-1" })).rejects.toThrow("Permissão insuficiente.");
  });
});
