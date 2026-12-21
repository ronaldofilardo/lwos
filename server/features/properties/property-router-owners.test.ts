import { beforeEach, describe, expect, it, vi } from "vitest";

const propertyRepoMocks = vi.hoisted(() => ({
  addPropertyOwnerRecord: vi.fn(), createPropertyRecord: vi.fn(),
  getPropertyRecord: vi.fn(), listPropertyOwners: vi.fn(),
  listPropertyRecords: vi.fn(), removePropertyRecord: vi.fn(),
  removePropertyOwnerRecord: vi.fn(), updatePropertyOwnerRecord: vi.fn(),
  updatePropertyRecord: vi.fn(),
}));
const auditMocks = vi.hoisted(() => ({ recordAudit: vi.fn() }));
const docReqMocks = vi.hoisted(() => ({
  reconcileEntityDocuments: vi.fn(),
  computePropertyCategories: vi.fn(),
}));
const accessMocks = vi.hoisted(() => ({
  assertFamilyAccess: vi.fn(), requireRole: vi.fn(), requirePermission: vi.fn(),
}));

vi.mock("./property-repository", () => propertyRepoMocks);
vi.mock("./property-delete-repository", () => ({
  removePropertyRecord: propertyRepoMocks.removePropertyRecord,
}));
vi.mock("../audit/audit-repository", () => auditMocks);
vi.mock("../documents/document-requirements", () => docReqMocks);
vi.mock("../access/family-access", () => ({ assertFamilyAccess: accessMocks.assertFamilyAccess }));
vi.mock("../access/authorization", () => ({
  requireRole: accessMocks.requireRole,
  requirePermission: accessMocks.requirePermission,
}));

import { propertyRouter } from "./property-router";

function caller(role = "SOCIO") {
  return propertyRouter.createCaller({
    req: { ip: "1.1.1.1" } as never, res: {} as never, user: { id: 7, role },
  } as never);
}

describe("propertyRouter titularidades", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.requireRole.mockReturnValue({ id: 7, role: "SOCIO" });
    accessMocks.requirePermission.mockReturnValue({ id: 7 });
    accessMocks.assertFamilyAccess.mockResolvedValue(undefined);
    auditMocks.recordAudit.mockResolvedValue(undefined);
    propertyRepoMocks.getPropertyRecord.mockResolvedValue({ id: "imovel-1", familyId: "fam-1" });
    propertyRepoMocks.listPropertyOwners.mockResolvedValue([{ id: "own-1" }]);
    propertyRepoMocks.addPropertyOwnerRecord.mockResolvedValue("own-1");
    propertyRepoMocks.updatePropertyOwnerRecord.mockResolvedValue(undefined);
    propertyRepoMocks.removePropertyOwnerRecord.mockResolvedValue("own-1");
  });

  it("lista os titulares após verificar acesso à família", async () => {
    await expect(caller().owners({ propertyId: "imovel-1" })).resolves.toEqual([{ id: "own-1" }]);
    expect(accessMocks.assertFamilyAccess).toHaveBeenCalledWith(expect.anything(), "fam-1");
  });

  it("devolve lista vazia quando o imóvel não existe", async () => {
    propertyRepoMocks.getPropertyRecord.mockResolvedValue(null);
    await expect(caller().owners({ propertyId: "sumido" })).resolves.toEqual([]);
  });

  it("registra titularidade pessoa e audita TITULARIDADE_REGISTRADA", async () => {
    await expect(caller().addOwner({
      propertyId: "imovel-1", personId: "p1", ownershipPercentage: 100, rightType: "PROPRIEDADE",
    })).resolves.toEqual({ ownerId: "own-1" });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "TITULARIDADE_REGISTRADA",
      metadata: expect.objectContaining({ ownerId: "own-1", personId: "p1", ownershipPercentage: 100 }),
    }));
  });

  it("atualiza titularidade e audita TITULARIDADE_ATUALIZADA", async () => {
    await expect(caller().updateOwner({
      propertyId: "imovel-1", ownerId: "own-1", ownershipPercentage: 40,
    })).resolves.toEqual({ success: true });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "TITULARIDADE_ATUALIZADA", metadata: { ownerId: "own-1" },
    }));
  });

  it("remove titularidade e audita TITULARIDADE_REMOVIDA", async () => {
    await expect(caller().removeOwner({ propertyId: "imovel-1", ownerId: "own-1" }))
      .resolves.toEqual({ success: true });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "TITULARIDADE_REMOVIDA", metadata: { ownerId: "own-1" },
    }));
  });

  it("rejeita remoção de titularidade quando o imóvel não existe", async () => {
    propertyRepoMocks.getPropertyRecord.mockResolvedValue(null);
    await expect(caller().removeOwner({ propertyId: "sumido", ownerId: "own-1" }))
      .rejects.toThrow("Imóvel não encontrado.");
  });
});
