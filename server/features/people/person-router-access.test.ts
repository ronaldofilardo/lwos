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
const accessMocks = vi.hoisted(() => ({
  assertFamilyAccess: vi.fn(),
  requireRole: vi.fn(),
  requirePermission: vi.fn(),
}));

vi.mock("./person-repository", () => personRepoMocks);
vi.mock("./person-delete-repository", () => ({
  removePersonRecord: personRepoMocks.removePersonRecord,
}));
vi.mock("../audit/audit-repository", () => auditMocks);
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

describe("personRouter exclusão, titularidade e permissão", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.requirePermission.mockReturnValue({ id: 7 });
    accessMocks.assertFamilyAccess.mockResolvedValue(undefined);
    auditMocks.recordAudit.mockResolvedValue(undefined);
    personRepoMocks.removePersonRecord.mockResolvedValue({ archivedDocuments: 2 });
    personRepoMocks.setPrimaryContact.mockResolvedValue({ migratedFiles: 1 });
  });

  it("exclui pessoa e audita com archivedDocuments", async () => {
    await expect(createCaller().remove({ familyId: "fam-1", personId: "p-1" })).resolves.toEqual({
      archivedDocuments: 2,
    });
    expect(personRepoMocks.removePersonRecord).toHaveBeenCalledWith("fam-1", "p-1");
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "PESSOA_EXCLUIDA",
        entityId: "p-1",
        metadata: { archivedDocuments: 2 },
      })
    );
  });

  it("define titular e audita com migratedFiles", async () => {
    await expect(
      createCaller().setPrimaryContact({ familyId: "fam-1", personId: "p-1" })
    ).resolves.toEqual({ success: true, migratedFiles: 1 });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "TITULAR_FAMILIA_DEFINIDO",
        metadata: { migratedFiles: 1 },
      })
    );
  });

  it("exige papel de equipe para criar", async () => {
    accessMocks.requirePermission.mockImplementation(() => {
      throw new Error("Permissão insuficiente.");
    });
    await expect(createCaller("CLIENTE").create(validInput as never)).rejects.toThrow(
      "Permissão insuficiente."
    );
    expect(personRepoMocks.addPersonRecord).not.toHaveBeenCalled();
  });
});
