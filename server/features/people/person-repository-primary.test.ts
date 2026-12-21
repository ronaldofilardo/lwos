/**
 * @description Troca de titular, migração de storage e dependentes (IRPF).
 * @see server/features/people/person-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const familyMocks = vi.hoisted(() => ({ getFamilyRecord: vi.fn() }));
const pathMocks = vi.hoisted(() => ({ findFamilyIdByPrimaryContactCpf: vi.fn(), resolveFamilyStorageFolder: vi.fn() }));
const migrationMocks = vi.hoisted(() => ({ migrateFamilyStorageFolder: vi.fn() }));
const idMocks = vi.hoisted(() => ({ createId: vi.fn() }));
const dependentIrpfMocks = vi.hoisted(() => ({ syncDependentIrpfStatus: vi.fn() }));

vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../families/family-repository", () => familyMocks);
vi.mock("../../lib/family-storage-path", () => pathMocks);
vi.mock("../../lib/family-storage-migration", () => migrationMocks);
vi.mock("../_shared/ids", () => idMocks);
vi.mock("../documents/dependent-irpf", () => dependentIrpfMocks);

import { addPersonRecord, setPrimaryContact, updatePersonRecord } from "./person-repository";
import { createQueuedDb } from "./person-test-db";

const dependenteInput = {
  familyId: "familia-1", fullName: "Pedro Silva", email: "pedro@example.com", taxId: "12345678909",
  birthDate: "2005-06-15", phone: "11999997777", vinculo: "FILHO", civilStatus: "SOLTEIRO",
  city: "São Paulo", uf: "SP", isDependent: true,
} as never;

const filhoDaCasa = {
  id: "pessoa-1", familyId: "familia-1", vinculo: "FILHO", taxId: "52998224725",
  isPrimaryContact: false, parentPersonId: null, civilStatus: "SOLTEIRO", maritalRegime: "NA", isDependent: false,
};

describe("person-repository titular e storage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("recusa pessoa fora da família e migra storage na troca de titular", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[]]).db);
    await expect(setPrimaryContact({ familyId: "familia-1", personId: "inexistente" } as never)).rejects.toThrow("Pessoa não encontrada nesta família.");
    expect(pathMocks.resolveFamilyStorageFolder).not.toHaveBeenCalled();

    const swap = createQueuedDb([[{ id: "pessoa-2", taxId: "52998224725", familyId: "familia-1" }]]);
    databaseMocks.requireDatabase.mockResolvedValue(swap.db);
    pathMocks.findFamilyIdByPrimaryContactCpf.mockResolvedValue(null);
    pathMocks.resolveFamilyStorageFolder.mockResolvedValueOnce("cpf-antigo").mockResolvedValueOnce("cpf-novo");
    migrationMocks.migrateFamilyStorageFolder.mockResolvedValue({ migratedFiles: 3 });

    await expect(setPrimaryContact({ familyId: "familia-1", personId: "pessoa-2" } as never)).resolves.toEqual({ migratedFiles: 3 });
    expect(swap.updateSet).toHaveBeenCalledWith(expect.objectContaining({ isPrimaryContact: true, vinculo: "TITULAR" }));
    expect(swap.updateSet).toHaveBeenCalledWith(expect.objectContaining({ vinculo: null }));
    expect(migrationMocks.migrateFamilyStorageFolder).toHaveBeenCalledWith("familia-1", "cpf-antigo", "cpf-novo");
  });
});

describe("person-repository dependente (IRPF do titular)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("recusa dependente sem titular na criação e na edição", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[], []]).db);
    await expect(addPersonRecord(dependenteInput)).rejects.toThrow("ainda não tem titular marcado");
    expect(dependentIrpfMocks.syncDependentIrpfStatus).not.toHaveBeenCalled();

    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[{ ...filhoDaCasa, isDependent: true }], []]).db);
    await expect(updatePersonRecord({ familyId: "familia-1", personId: "pessoa-1", fullName: "Pedro Silva", taxId: "52998224725", birthDate: "2005-06-15", email: "pedro@example.com", phone: "11999997777", city: "São Paulo", uf: "SP", civilStatus: "SOLTEIRO" } as never))
      .rejects.toThrow("ainda não tem titular marcado");
  });

  it("permite dependente com titular e sincroniza IRPF na criação e edição", async () => {
    const createPending = createQueuedDb([[], [{ id: "titular-1" }], [{ id: "titular-1" }]]);
    databaseMocks.requireDatabase.mockResolvedValue(createPending.db);
    dependentIrpfMocks.syncDependentIrpfStatus.mockResolvedValue(1);
    idMocks.createId.mockReturnValueOnce("pessoa-1").mockReturnValue("doc");
    await expect(addPersonRecord(dependenteInput)).resolves.toBe("pessoa-1");
    expect(dependentIrpfMocks.syncDependentIrpfStatus).toHaveBeenCalledWith("familia-1");

    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[filhoDaCasa], [{ id: "titular-1" }], [{ status: "VALIDADO" }]]).db);
    await expect(updatePersonRecord({ familyId: "familia-1", personId: "pessoa-1", fullName: "Pedro Silva", taxId: "52998224725", birthDate: "2005-06-15", email: "pedro@example.com", phone: "11999997777", city: "São Paulo", uf: "SP", civilStatus: "SOLTEIRO", isDependent: true } as never))
      .resolves.toEqual({ personId: "pessoa-1", migratedFiles: 0 });
  });
});
