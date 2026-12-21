/**
 * @description Upload, revisão e dispensa no documentRouter.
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

const document = { id: "doc-1", familyId: "fam-1", status: "PENDENTE" };
const caller = (role = "SOCIO") => documentRouter.createCaller({ req: { ip: "1.1.1.1" } as never, res: {} as never, user: { id: 7, role } } as never);
const uploadInput = { documentId: "doc-1", fileName: "rg.pdf", mimeType: "application/pdf", base64Data: "dGVzdA==" };

describe("document-router upload, revisão e dispensa", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.assertFamilyAccess.mockResolvedValue({ id: 7, role: "SOCIO" });
    repositoryMocks.getDocumentRecord.mockResolvedValue(document);
    uploadMocks.storeDocumentVersion.mockResolvedValue({ versionNumber: 3 });
    reviewMocks.reviewDocumentRecord.mockResolvedValue(undefined);
    reviewMocks.dispenseDocumentRecord.mockResolvedValue(undefined);
    auditMocks.recordAudit.mockResolvedValue(undefined);
  });

  it("faz upload da versão e falha se documento não existe", async () => {
    await expect(caller().uploadVersion(uploadInput)).resolves.toEqual({ versionNumber: 3 });
    expect(uploadMocks.storeDocumentVersion).toHaveBeenCalledWith({ ...uploadInput, userId: 7 });
    repositoryMocks.getDocumentRecord.mockResolvedValue(null);
    await expect(caller().uploadVersion(uploadInput)).rejects.toThrow("Documento não encontrado.");
  });

  it("revisa documento exigindo sócio e existência", async () => {
    await expect(caller().review({ documentId: "doc-1", status: "VALIDADO" })).resolves.toEqual({ success: true });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "DOCUMENTO_VALIDADO" }));
    await expect(caller("ANALISTA").review({ documentId: "doc-1", status: "VALIDADO" })).rejects.toThrow("Permissão insuficiente.");
    repositoryMocks.getDocumentRecord.mockResolvedValue(null);
    await expect(caller().review({ documentId: "sumido", status: "REJEITADO" })).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("dispensa com ou sem solicitante e bloqueia não-sócio", async () => {
    await expect(caller().dispense({ documentId: "doc-1", reason: "Duplicado", requestedBy: "9" })).resolves.toEqual({ success: true });
    expect(reviewMocks.dispenseDocumentRecord).toHaveBeenCalledWith({ documentId: "doc-1", reason: "Duplicado", requestedBy: "9", approvedBy: "7" });
    await expect(caller().dispense({ documentId: "doc-1", reason: "Desatualizado" })).resolves.toEqual({ success: true });
    expect(auditMocks.recordAudit).toHaveBeenLastCalledWith(expect.objectContaining({ metadata: { reason: "Desatualizado", requestedBy: "SOLICITANTE_NAO_INFORMADO" } }));
    await expect(caller("ANALISTA").dispense({ documentId: "doc-1", reason: "Duplicado" })).rejects.toThrow("Permissão insuficiente.");
    repositoryMocks.getDocumentRecord.mockResolvedValue(null);
    await expect(caller().dispense({ documentId: "sumido", reason: "Duplicado" })).rejects.toThrow("Documento não encontrado.");
  });
});
