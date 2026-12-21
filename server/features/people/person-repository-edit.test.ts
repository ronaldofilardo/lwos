/**
 * @description Edição de pessoas e migração de storage ao alterar CPF do titular.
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

import { updatePersonRecord } from "./person-repository";
import { createQueuedDb } from "./person-test-db";

const filha = { id: "pessoa-2", familyId: "familia-1", vinculo: "FILHO", taxId: "52998224725", isPrimaryContact: false, parentPersonId: null };

describe("person-repository edição", () => {
  beforeEach(() => vi.clearAllMocks());

  it("falha quando pessoa não existe e atualiza campos editáveis", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[]]).db);
    await expect(updatePersonRecord({ familyId: "familia-1", personId: "sumida", fullName: "Ana", taxId: "52998224725", birthDate: "1990-01-01", email: "ana@x.com", phone: "11999998888", city: "São Paulo", uf: "SP" } as never))
      .rejects.toThrow("Pessoa não encontrada nesta família.");

    const ok = createQueuedDb([[{ ...filha, id: "pessoa-1", civilStatus: "SOLTEIRO", maritalRegime: "NA" }]]);
    databaseMocks.requireDatabase.mockResolvedValue(ok.db);
    await expect(updatePersonRecord({ familyId: "familia-1", personId: "pessoa-1", fullName: "Ana Editada", taxId: "52998224725", birthDate: "1990-01-01", email: "ana@x.com", phone: "11999998888", city: "São Paulo", uf: "SP", civilStatus: "SOLTEIRO" } as never))
      .resolves.toEqual({ personId: "pessoa-1", migratedFiles: 0 });
    expect(ok.updateWhere).toHaveBeenCalled();
  });

  it("migra storage quando o CPF do titular muda", async () => {
    const person = { id: "pessoa-1", familyId: "familia-1", vinculo: "TITULAR", taxId: "52998224725", isPrimaryContact: true, parentPersonId: null, civilStatus: "CASADO", maritalRegime: "CPB" };
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[person], []]).db);
    pathMocks.findFamilyIdByPrimaryContactCpf.mockResolvedValue(null);
    pathMocks.resolveFamilyStorageFolder.mockResolvedValueOnce("cpf-antigo").mockResolvedValueOnce("cpf-novo");
    migrationMocks.migrateFamilyStorageFolder.mockResolvedValue({ migratedFiles: 2 });

    await expect(updatePersonRecord({ familyId: "familia-1", personId: "pessoa-1", fullName: "Ana Silva", taxId: "11144477735", birthDate: "1990-01-01", email: "ana@x.com", phone: "11999998888", city: "São Paulo", uf: "SP", civilStatus: "CASADO", maritalRegime: "CPB", spouseName: "João Silva" } as never))
      .resolves.toEqual({ personId: "pessoa-1", migratedFiles: 2 });
    expect(migrationMocks.migrateFamilyStorageFolder).toHaveBeenCalledWith("familia-1", "cpf-antigo", "cpf-novo");
  });

  it("valida nascimento na edição e trata menor, cônjuge e vínculo nulo", async () => {
    const parent = { id: "pessoa-pai", vinculo: "FILHO", fullName: "Pai", birthDate: "2000-01-01" };
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[{ ...filha, parentPersonId: "pessoa-pai" }], [parent], []]).db);
    await expect(updatePersonRecord({ familyId: "familia-1", personId: "pessoa-2", fullName: "Neto", taxId: "52998224725", birthDate: "1999-06-01", city: "São Paulo", uf: "SP", civilStatus: "SOLTEIRO" } as never))
      .rejects.toThrow("Data de nascimento anterior");

    const menor = `${new Date().getFullYear() - 10}-06-15`;
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[{ ...filha, civilStatus: "CASADO", maritalRegime: "CPB" }]]).db);
    await expect(updatePersonRecord({ familyId: "familia-1", personId: "pessoa-2", fullName: "Filho Menor", taxId: "52998224725", birthDate: menor, city: "São Paulo", uf: "SP", civilStatus: "SOLTEIRO", addressSameAsPrimary: true } as never))
      .resolves.toEqual({ personId: "pessoa-2", migratedFiles: 0 });

    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[{ ...filha, id: "pessoa-c", vinculo: "CONJUGE", civilStatus: null, maritalRegime: null }]]).db);
    await expect(updatePersonRecord({ familyId: "familia-1", personId: "pessoa-c", fullName: "Cônjuge Editado", taxId: "52998224725", birthDate: "1992-05-05", phone: "11988887777", city: "São Paulo", uf: "SP" } as never))
      .resolves.toEqual({ personId: "pessoa-c", migratedFiles: 0 });

    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[{ ...filha, id: "pessoa-x", vinculo: null, civilStatus: null, maritalRegime: null }]]).db);
    await expect(updatePersonRecord({ familyId: "familia-1", personId: "pessoa-x", fullName: "Sem Vínculo", taxId: "52998224725", birthDate: "1990-01-01", email: "x@x.com", phone: "11999998888", city: "São Paulo", uf: "SP", civilStatus: "SOLTEIRO" } as never))
      .resolves.toEqual({ personId: "pessoa-x", migratedFiles: 0 });
  });
});
