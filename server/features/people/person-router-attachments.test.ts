import { beforeEach, describe, expect, it, vi } from "vitest";

const personRepoMocks = vi.hoisted(() => ({ getPersonRecord: vi.fn() }));
const auditMocks = vi.hoisted(() => ({ recordAudit: vi.fn() }));
const documentRepoMocks = vi.hoisted(() => ({ findOrCreateDocumentRecord: vi.fn() }));
const documentUploadMocks = vi.hoisted(() => ({ storeDocumentVersion: vi.fn() }));
const accessMocks = vi.hoisted(() => ({
  assertFamilyAccess: vi.fn(),
  requirePermission: vi.fn(),
}));

vi.mock("./person-repository", () => personRepoMocks);
vi.mock("../audit/audit-repository", () => auditMocks);
vi.mock("../documents/document-repository", () => documentRepoMocks);
vi.mock("../documents/document-upload", () => documentUploadMocks);
vi.mock("./../access/family-access", () => ({
  assertFamilyAccess: accessMocks.assertFamilyAccess,
}));
vi.mock("./../access/authorization", () => ({
  requirePermission: accessMocks.requirePermission,
}));

import { personRouter } from "./person-router";

const validAttachment = {
  category: "IDENTIFICACAO",
  fileName: "rg.pdf",
  mimeType: "application/pdf",
  base64Data: "aGVsbG8td29ybGQ=",
};

function createCaller() {
  return personRouter.createCaller({
    req: { ip: "1.1.1.1" } as never,
    res: {} as never,
    user: { id: 7, role: "SOCIO" },
  } as never);
}

describe("personRouter anexos", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.requirePermission.mockReturnValue({ id: 7 });
    accessMocks.assertFamilyAccess.mockResolvedValue(undefined);
    auditMocks.recordAudit.mockResolvedValue(undefined);
  });

  it("anexa documentos de pessoa com auditoria", async () => {
    personRepoMocks.getPersonRecord.mockResolvedValue({ id: "p-1", familyId: "fam-1" });
    documentRepoMocks.findOrCreateDocumentRecord.mockResolvedValue("doc-1");
    documentUploadMocks.storeDocumentVersion.mockResolvedValue({ versionNumber: 1 });

    await expect(
      createCaller().attachDocuments({
        familyId: "fam-1",
        personId: "p-1",
        attachments: [validAttachment],
      } as never)
    ).resolves.toEqual({
      stored: [{ documentId: "doc-1", versionNumber: 1, category: "IDENTIFICACAO" }],
    });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "ANEXOS_PESSOA_ENVIADOS",
        metadata: expect.objectContaining({ count: 1 }),
      })
    );
  });

  it("recusa anexos quando a pessoa pertence a outra família", async () => {
    personRepoMocks.getPersonRecord.mockResolvedValue({ id: "p-1", familyId: "outra-fam" });

    await expect(
      createCaller().attachDocuments({
        familyId: "fam-1",
        personId: "p-1",
        attachments: [validAttachment],
      } as never)
    ).rejects.toThrow("Pessoa não encontrada nesta família.");
    expect(documentUploadMocks.storeDocumentVersion).not.toHaveBeenCalled();
  });

  it("recusa anexos quando a pessoa não existe", async () => {
    personRepoMocks.getPersonRecord.mockResolvedValue(null);

    await expect(
      createCaller().attachDocuments({
        familyId: "fam-1",
        personId: "sumido",
        attachments: [validAttachment],
      } as never)
    ).rejects.toThrow("Pessoa não encontrada nesta família.");
  });
});
