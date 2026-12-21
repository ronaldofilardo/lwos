import { beforeEach, describe, expect, it, vi } from "vitest";

const personRepoMocks = vi.hoisted(() => ({
  addPersonRecord: vi.fn(),
  getPersonRecord: vi.fn(),
  listPeopleByFamily: vi.fn(),
  removePersonRecord: vi.fn(),
  setPrimaryContact: vi.fn(),
  updatePersonRecord: vi.fn(),
}));
const auditMocks = vi.hoisted(() => ({ recordAudit: vi.fn() }));
const certidaoMocks = vi.hoisted(() => ({ ensureCertidoesForSubject: vi.fn() }));
const requirementsMocks = vi.hoisted(() => ({
  reconcileEntityDocuments: vi.fn(),
  computePersonCategories: vi.fn(),
}));
const accessMocks = vi.hoisted(() => ({
  assertFamilyAccess: vi.fn(),
  requireRole: vi.fn(),
  requirePermission: vi.fn(),
}));

vi.mock("./person-repository", () => personRepoMocks);
vi.mock("../audit/audit-repository", () => auditMocks);
vi.mock("../certidoes/certidao-repository", () => certidaoMocks);
vi.mock("../documents/document-requirements", () => requirementsMocks);
vi.mock("../documents/person-document-categories", () => ({
  computePersonCategories: requirementsMocks.computePersonCategories,
}));
vi.mock("./../access/family-access", () => ({
  assertFamilyAccess: accessMocks.assertFamilyAccess,
}));
vi.mock("./../access/authorization", () => ({
  requireRole: accessMocks.requireRole,
  requirePermission: accessMocks.requirePermission,
}));

import { personRouter } from "./person-router";

const validInput = {
  familyId: "fam-1",
  fullName: "Ana Silva",
  email: "ana@x.com",
  taxId: "52998224725",
  birthDate: "1990-01-01",
  phone: "11999998888",
  vinculo: "TITULAR",
  civilStatus: "CASADO",
  maritalRegime: "CPB",
  spouseName: "João",
  city: "São Paulo",
  uf: "SP",
  isPrimaryContact: true,
};

function createCaller(role = "SOCIO") {
  return personRouter.createCaller({
    req: { ip: "1.1.1.1" } as never,
    res: {} as never,
    user: { id: 7, role },
  } as never);
}

describe("personRouter CRUD", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.requireRole.mockReturnValue({ id: 7, role: "SOCIO" });
    accessMocks.requirePermission.mockReturnValue({ id: 7 });
    accessMocks.assertFamilyAccess.mockResolvedValue(undefined);
    auditMocks.recordAudit.mockResolvedValue(undefined);
    certidaoMocks.ensureCertidoesForSubject.mockResolvedValue(undefined);
    personRepoMocks.addPersonRecord.mockResolvedValue("pessoa-1");
    personRepoMocks.getPersonRecord.mockResolvedValue({
      id: "p-1",
      vinculo: "TITULAR",
      civilStatus: "CASADO",
      isDependent: false,
    });
    requirementsMocks.reconcileEntityDocuments.mockResolvedValue({ created: 1, removed: 0 });
    requirementsMocks.computePersonCategories.mockReturnValue(["IRPF"]);
    personRepoMocks.listPeopleByFamily.mockResolvedValue([{ id: "p-1" }]);
    personRepoMocks.updatePersonRecord.mockResolvedValue({ personId: "p-1", migratedFiles: 3 });
    personRepoMocks.removePersonRecord.mockResolvedValue({ archivedDocuments: 2 });
    personRepoMocks.setPrimaryContact.mockResolvedValue({ migratedFiles: 1 });
  });

  it("lista pessoas após verificar acesso à família", async () => {
    await expect(createCaller().list({ familyId: "fam-1" })).resolves.toEqual([{ id: "p-1" }]);
    expect(accessMocks.assertFamilyAccess).toHaveBeenCalledWith(expect.anything(), "fam-1");
    expect(personRepoMocks.listPeopleByFamily).toHaveBeenCalledWith("fam-1");
  });

  it("cria pessoa com certidões e auditoria PESSOA_CRIADA", async () => {
    await expect(createCaller().create(validInput as never)).resolves.toEqual({ personId: "pessoa-1" });
    expect(personRepoMocks.addPersonRecord).toHaveBeenCalledWith({ ...validInput, spouseCpf: "" });
    expect(certidaoMocks.ensureCertidoesForSubject).toHaveBeenCalledWith({
      familyId: "fam-1",
      scope: "PESSOA",
      subjectId: "pessoa-1",
    });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({ action: "PESSOA_CRIADA", entityId: "pessoa-1", familyId: "fam-1" })
    );
  });

  it("atualiza pessoa e audita com migratedFiles", async () => {
    await expect(createCaller().update({ ...validInput, personId: "p-1" } as never)).resolves.toEqual({
      personId: "p-1",
      migratedFiles: 3,
    });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({ action: "PESSOA_ATUALIZADA", entityId: "p-1" })
    );
    expect(requirementsMocks.reconcileEntityDocuments).toHaveBeenCalledWith(
      expect.objectContaining({ familyId: "fam-1", entityType: "PESSOA", entityId: "p-1" })
    );
  });
});
