/**
 * @description Validação de data-base obrigatória em balanço/balancete no documentRouter.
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

const caller = () => documentRouter.createCaller({ req: { ip: "1.1.1.1" } as never, res: {} as never, user: { id: 7, role: "SOCIO" } } as never);
const balanceDocument = { id: "doc-bal-1", familyId: "fam-1", entityType: "SOCIEDADE", entityId: "soc-1", category: "Balanço Fechado", status: "PENDENTE" };
const balanceInput = { documentId: "doc-bal-1", fileName: "balanco.pdf", mimeType: "application/pdf", base64Data: "aGVsbG8td29ybGQ=" };

describe("document-router balanço/balancete (data-base)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.assertFamilyAccess.mockResolvedValue({ id: 7, role: "SOCIO" });
    repositoryMocks.getDocumentRecord.mockResolvedValue(balanceDocument);
    uploadMocks.storeDocumentVersion.mockResolvedValue({ versionNumber: 1 });
    auditMocks.recordAudit.mockResolvedValue(undefined);
  });

  it("grava a data-base, envia a versão e audita", async () => {
    await expect(caller().uploadVersion({ ...balanceInput, referenceDate: "2025-12-31" })).resolves.toEqual({ versionNumber: 1 });
    expect(uploadMocks.storeDocumentVersion).toHaveBeenCalledWith({ ...balanceInput, userId: 7 });
    expect(repositoryMocks.setDocumentReferenceDate).toHaveBeenCalledWith("doc-bal-1", "2025-12-31");
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "VERSAO_DOCUMENTO_ENVIADA", metadata: { version: 1, category: "Balanço Fechado", referenceDate: "2025-12-31" },
    }));
  });

  it("recusa envio sem data-base, futura ou inválida", async () => {
    await expect(caller().uploadVersion(balanceInput)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    const future = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10);
    await expect(caller().uploadVersion({ ...balanceInput, referenceDate: future })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller().uploadVersion({ ...balanceInput, referenceDate: "31/12/2025" })).rejects.toThrow();
    expect(uploadMocks.storeDocumentVersion).not.toHaveBeenCalled();
  });

  it("exige data-base em Balance Sheet e dispensa em documento comum", async () => {
    repositoryMocks.getDocumentRecord.mockResolvedValue({ ...balanceDocument, category: "Balance Sheet" });
    await expect(caller().uploadVersion(balanceInput)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller().uploadVersion({ ...balanceInput, referenceDate: "2025-06-30" })).resolves.toEqual({ versionNumber: 1 });

    repositoryMocks.getDocumentRecord.mockResolvedValue({ ...balanceDocument, entityType: "PESSOA", category: "RG" });
    repositoryMocks.setDocumentReferenceDate.mockClear();
    await expect(caller().uploadVersion({ ...balanceInput, referenceDate: "2025-12-31" })).resolves.toEqual({ versionNumber: 1 });
    expect(repositoryMocks.setDocumentReferenceDate).not.toHaveBeenCalled();
  });
});
