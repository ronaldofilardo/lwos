/**
 * @description Criação de pessoas (titular, cônjuge, menor e duplicidade de CPF).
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

import { addPersonRecord } from "./person-repository";
import { createQueuedDb, titularInput } from "./person-test-db";

describe("person-repository criação", () => {
  beforeEach(() => vi.clearAllMocks());

  it("bloqueia novo titular quando CPF já pertence a outra família", async () => {
    const { db } = createQueuedDb([[]]);
    databaseMocks.requireDatabase.mockResolvedValue(db);
    pathMocks.findFamilyIdByPrimaryContactCpf.mockResolvedValue("familia-conflito");
    familyMocks.getFamilyRecord.mockResolvedValue({ name: "Família Costa" });
    await expect(addPersonRecord(titularInput)).rejects.toThrow("Família Costa");
    expect(db.transaction).toHaveBeenCalledTimes(1);

    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[]]).db);
    pathMocks.findFamilyIdByPrimaryContactCpf.mockResolvedValue("fam-x");
    familyMocks.getFamilyRecord.mockResolvedValue(null);
    await expect(addPersonRecord(titularInput)).rejects.toThrow("fam-x");
  });

  it("cria titular em transação e define primeiro membro como Titular por padrão", async () => {
    const first = createQueuedDb([[]]);
    databaseMocks.requireDatabase.mockResolvedValue(first.db);
    pathMocks.findFamilyIdByPrimaryContactCpf.mockResolvedValue(null);
    idMocks.createId.mockReturnValueOnce("pessoa-1").mockReturnValue("doc");
    await expect(addPersonRecord(titularInput)).resolves.toBe("pessoa-1");
    expect(first.transaction).toHaveBeenCalledTimes(1);
    expect(first.insertValues).toHaveBeenCalledWith(expect.arrayContaining([expect.objectContaining({ category: "IRPF" })]));

    const auto = createQueuedDb([[]]);
    databaseMocks.requireDatabase.mockResolvedValue(auto.db);
    idMocks.createId.mockReturnValueOnce("pessoa-primeira").mockReturnValue("doc");
    await addPersonRecord({ familyId: "familia-nova", fullName: "Primeiro Membro", taxId: "52998224725", birthDate: "1985-01-01", civilStatus: "SOLTEIRO", city: "São Paulo", uf: "SP" } as never);
    expect(auto.insertValues).toHaveBeenCalledWith(expect.objectContaining({ id: "pessoa-primeira", vinculo: "TITULAR", isPrimaryContact: true }));
  });

  it("recusa CPF duplicado no projeto e segundo cônjuge", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[{ id: "outra", fullName: "Outra" }]]).db);
    await expect(addPersonRecord(titularInput)).rejects.toThrow("Este CPF já está cadastrado neste projeto (Outra).");

    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[], [{ id: "conj-1" }]]).db);
    await expect(addPersonRecord({ ...(titularInput as object), fullName: "Cônjuge", taxId: "11144477735", vinculo: "CONJUGE", civilStatus: undefined, maritalRegime: undefined, spouseName: undefined, isPrimaryContact: false } as never))
      .rejects.toThrow("Este projeto já possui um cônjuge.");
  });

  it("aplica default CASADO/CPB para cônjuge e SOLTEIRO/NA para menor", async () => {
    const spouse = createQueuedDb([[], []]);
    databaseMocks.requireDatabase.mockResolvedValue(spouse.db);
    idMocks.createId.mockReturnValueOnce("pessoa-conj").mockReturnValue("doc");
    await addPersonRecord({ familyId: "familia-1", fullName: "Cônjuge", taxId: "11144477735", birthDate: "1992-05-05", phone: "11988887777", city: "São Paulo", uf: "SP", vinculo: "CONJUGE" } as never);
    expect(spouse.insertValues).toHaveBeenCalledWith(expect.objectContaining({ civilStatus: "CASADO", maritalRegime: "CPB", vinculo: "CONJUGE" }));

    const minor = createQueuedDb([[]]);
    databaseMocks.requireDatabase.mockResolvedValue(minor.db);
    idMocks.createId.mockReturnValueOnce("pessoa-filho").mockReturnValue("doc");
    await addPersonRecord({ familyId: "familia-1", fullName: "Filho Menor", taxId: "11144477735", birthDate: `${new Date().getFullYear() - 10}-06-15`, city: "São Paulo", uf: "SP", vinculo: "FILHO", civilStatus: "SOLTEIRO" } as never);
    expect(minor.insertValues).toHaveBeenCalledWith(expect.objectContaining({ civilStatus: "SOLTEIRO", maritalRegime: "NA" }));
  });
});
