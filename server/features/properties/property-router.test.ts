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

const validInput = {
  familyId: "fam-1", description: "Casa de praia", propertyCity: "Paraty",
  uf: "RJ", kind: "URBANO", inscricaoImobiliaria: "12345",
  hasRegistration: true, hasLaudemio: false, utility: "RESIDENCIAL", encumbranceType: "NAO_HA",
};

function caller(role = "SOCIO") {
  return propertyRouter.createCaller({
    req: { ip: "1.1.1.1" } as never, res: {} as never, user: { id: 7, role },
  } as never);
}

describe("propertyRouter CRUD", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.requireRole.mockReturnValue({ id: 7, role: "SOCIO" });
    accessMocks.requirePermission.mockReturnValue({ id: 7 });
    accessMocks.assertFamilyAccess.mockResolvedValue(undefined);
    auditMocks.recordAudit.mockResolvedValue(undefined);
    docReqMocks.reconcileEntityDocuments.mockResolvedValue({ created: 2, removed: 0 });
    docReqMocks.computePropertyCategories.mockReturnValue(["MATRICULA", "IPTU"]);
    propertyRepoMocks.listPropertyRecords.mockResolvedValue([{ id: "imovel-1" }]);
    propertyRepoMocks.getPropertyRecord.mockResolvedValue({ id: "imovel-1", familyId: "fam-1" });
    propertyRepoMocks.createPropertyRecord.mockResolvedValue("imovel-9");
    propertyRepoMocks.updatePropertyRecord.mockResolvedValue({ propertyId: "imovel-1" });
    propertyRepoMocks.removePropertyRecord.mockResolvedValue({ archivedDocuments: 3 });
  });

  it("lista imóveis após verificar acesso à família", async () => {
    await expect(caller().list({ familyId: "fam-1" })).resolves.toEqual([{ id: "imovel-1" }]);
    expect(accessMocks.assertFamilyAccess).toHaveBeenCalledWith(expect.anything(), "fam-1");
  });

  it("cria imóvel, gera requisitos de documento e audita IMOVEL_CRIADO", async () => {
    await expect(caller().create(validInput as never)).resolves.toEqual({ propertyId: "imovel-9" });
    expect(docReqMocks.reconcileEntityDocuments).toHaveBeenCalledWith(
      expect.objectContaining({ familyId: "fam-1", entityType: "IMOVEL" })
    );
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "IMOVEL_CRIADO", entityType: "IMOVEL", entityId: "imovel-9",
      actorUserId: 7, familyId: "fam-1", metadata: { requirements: 2, requirementsRemoved: 0 },
    }));
  });

  it("cria imóvel sem matrícula com os requisitos alternativos", async () => {
    docReqMocks.computePropertyCategories.mockReturnValue(["IPTU"]);
    await expect(caller().create({
      ...validInput, hasRegistration: false,
      alternativeDocType: "ESCRITURA_PUBLICA", noRegistrationReason: "Matrícula inexistente",
    } as never)).resolves.toEqual({ propertyId: "imovel-9" });
    expect(docReqMocks.reconcileEntityDocuments).toHaveBeenCalledWith(
      expect.objectContaining({ categories: ["IPTU"] })
    );
  });

  it("atualiza imóvel e audita IMOVEL_ATUALIZADO", async () => {
    await expect(caller().update({ ...validInput, propertyId: "imovel-1" } as never))
      .resolves.toEqual({ propertyId: "imovel-1" });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({ action: "IMOVEL_ATUALIZADO", entityId: "imovel-1" })
    );
  });

  it("rejeita atualização quando o imóvel não existe", async () => {
    propertyRepoMocks.getPropertyRecord.mockResolvedValue(null);
    await expect(caller().update({ ...validInput, propertyId: "sumido" } as never))
      .rejects.toThrow("Imóvel não encontrado.");
  });

  it("exclui imóvel e audita com archivedDocuments", async () => {
    await expect(caller().remove({ familyId: "fam-1", propertyId: "imovel-1" }))
      .resolves.toEqual({ archivedDocuments: 3 });
    expect(propertyRepoMocks.removePropertyRecord).toHaveBeenCalledWith("fam-1", "imovel-1");
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "IMOVEL_EXCLUIDO", entityId: "imovel-1", metadata: { archivedDocuments: 3 },
    }));
  });

  it("exige papel de equipe para excluir imóvel", async () => {
    accessMocks.requirePermission.mockImplementation(() => { throw new Error("Permissão insuficiente."); });
    await expect(caller("CLIENTE").remove({ familyId: "fam-1", propertyId: "imovel-1" }))
      .rejects.toThrow("Permissão insuficiente.");
    expect(propertyRepoMocks.removePropertyRecord).not.toHaveBeenCalled();
  });
});
