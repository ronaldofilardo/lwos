/**
 * @description Validação de linhagem (neto/bisneto e coerência de nascimento).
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
import { createQueuedDb } from "./person-test-db";

const baseChild = { familyId: "familia-1", taxId: "11144477735", city: "São Paulo", uf: "SP", civilStatus: "SOLTEIRO" };

describe("person-repository linhagem", () => {
  beforeEach(() => vi.clearAllMocks());

  it("recusa nascimento anterior ao pai/mãe e vínculo de pai inválido", async () => {
    const parent = { id: "pessoa-pai", vinculo: "FILHO", fullName: "Pai", birthDate: "2000-01-01" };
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[parent], [parent], []]).db);
    await expect(addPersonRecord({ ...baseChild, fullName: "Neto", birthDate: "1999-01-01", vinculo: "NETO", parentPersonId: "pessoa-pai" } as never))
      .rejects.toThrow("Data de nascimento anterior à do pai/mãe");

    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[{ id: "px", vinculo: "TITULAR", fullName: "Zé" }]]).db);
    await expect(addPersonRecord({ ...baseChild, fullName: "Neto", birthDate: "2015-01-01", vinculo: "NETO", parentPersonId: "px" } as never))
      .rejects.toThrow("Filho(a)");

    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[]]).db);
    await expect(addPersonRecord({ ...baseChild, fullName: "Neto", birthDate: "2015-01-01", vinculo: "NETO", parentPersonId: "sumido" } as never))
      .rejects.toThrow("Pai/mãe não encontrado");

    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[{ id: "p-filho", vinculo: "FILHO", fullName: "Filho", birthDate: "1980-01-01" }]]).db);
    await expect(addPersonRecord({ ...baseChild, fullName: "Bisneto", birthDate: "2015-01-01", vinculo: "BISNETO", parentPersonId: "p-filho" } as never))
      .rejects.toThrow("Neto(a)");
  });

  it("cria neto, bisneto e pula checagem quando o pai não tem data", async () => {
    const pai = { id: "pessoa-filho", vinculo: "FILHO", fullName: "Filho", birthDate: "1990-06-01" };
    const netoDb = createQueuedDb([[pai], [pai], []]);
    databaseMocks.requireDatabase.mockResolvedValue(netoDb.db);
    idMocks.createId.mockReturnValueOnce("neto-1").mockReturnValue("doc");
    await addPersonRecord({ ...baseChild, fullName: "Neto", birthDate: "2015-01-01", vinculo: "NETO", parentPersonId: "pessoa-filho" } as never);
    expect(netoDb.insertValues).toHaveBeenCalledWith(expect.objectContaining({ vinculo: "NETO", parentPersonId: "pessoa-filho" }));

    const neto = { id: "pessoa-neto", vinculo: "NETO", fullName: "Neto", birthDate: "2010-01-01" };
    const bisDb = createQueuedDb([[neto], [neto], []]);
    databaseMocks.requireDatabase.mockResolvedValue(bisDb.db);
    idMocks.createId.mockReturnValueOnce("bisneto-1").mockReturnValue("doc");
    await addPersonRecord({ ...baseChild, fullName: "Bisneto", birthDate: "2025-01-01", vinculo: "BISNETO", parentPersonId: "pessoa-neto" } as never);
    expect(bisDb.insertValues).toHaveBeenCalledWith(expect.objectContaining({ vinculo: "BISNETO" }));

    const paiSemData = { id: "pessoa-filho", vinculo: "FILHO", fullName: "Filho", birthDate: null };
    const skipDb = createQueuedDb([[paiSemData], [paiSemData], []]);
    databaseMocks.requireDatabase.mockResolvedValue(skipDb.db);
    idMocks.createId.mockReturnValueOnce("neto-2").mockReturnValue("doc");
    await expect(addPersonRecord({ ...baseChild, fullName: "Neto", birthDate: "2015-01-01", vinculo: "NETO", parentPersonId: "pessoa-filho" } as never)).resolves.toBe("neto-2");
  });
});
