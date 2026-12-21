/**
 * @description Exclusão de pessoas e consultas por família no person-repository.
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

import { documents as documentsTable } from "../../../drizzle/schema";
import { getPersonRecord, getPrimaryContact, listPeopleByFamily, removePersonRecord } from "./person-repository";
import { createQueuedDb, createSelectDb } from "./person-test-db";

const semVinculos = { id: "pessoa-2", familyId: "familia-1", fullName: "Filho", vinculo: "FILHO", isPrimaryContact: false };

describe("person-repository exclusão", () => {
  beforeEach(() => vi.clearAllMocks());

  it("recusa excluir titular, com dependentes, imóvel, sociedade ou ativo", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[{ ...semVinculos, isPrimaryContact: true }]]).db);
    await expect(removePersonRecord("familia-1", "pessoa-2")).rejects.toThrow("titular do projeto");
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[semVinculos], [{ id: "neto-1" }]]).db);
    await expect(removePersonRecord("familia-1", "pessoa-2")).rejects.toThrow("filhos/netos dependentes");
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[semVinculos], [], [{ id: "own-1" }]]).db);
    await expect(removePersonRecord("familia-1", "pessoa-2")).rejects.toThrow("titular de imóvel");
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[semVinculos], [], [], [{ id: "st-1" }]]).db);
    await expect(removePersonRecord("familia-1", "pessoa-2")).rejects.toThrow("participação em sociedade");
    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[semVinculos], [], [], [], [{ id: "asset-1" }]]).db);
    await expect(removePersonRecord("familia-1", "pessoa-2")).rejects.toThrow("responsável por ativos");
  });

  it("sem vínculos: arquiva documentos e remove a pessoa", async () => {
    const { db, deleteWhere } = createQueuedDb([[semVinculos], [], [], [], [], [{ id: "doc-1" }, { id: "doc-2" }]]);
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(removePersonRecord("familia-1", "pessoa-2")).resolves.toEqual({ archivedDocuments: 2 });
    expect(db.update).toHaveBeenCalledWith(documentsTable);
    expect(deleteWhere).toHaveBeenCalled();
  });
});

describe("consultas de pessoas por família", () => {
  beforeEach(() => vi.clearAllMocks());

  it("retorna pessoa por id, lista da família e titular (inclusive fallback legado)", async () => {
    const found = createSelectDb([{ id: "pessoa-1", fullName: "Ana" }]);
    databaseMocks.requireDatabase.mockResolvedValue(found.db);
    await expect(getPersonRecord("pessoa-1")).resolves.toEqual({ id: "pessoa-1", fullName: "Ana" });
    expect(found.limit).toHaveBeenCalledWith(1);

    databaseMocks.requireDatabase.mockResolvedValue(createSelectDb([]).db);
    await expect(getPersonRecord("inexistente")).resolves.toBeNull();

    const listed = createSelectDb([{ id: "a" }, { id: "b" }]);
    databaseMocks.requireDatabase.mockResolvedValue(listed.db);
    await expect(listPeopleByFamily("familia-1")).resolves.toEqual([{ id: "a" }, { id: "b" }]);
    expect(listed.limit).not.toHaveBeenCalled();

    databaseMocks.requireDatabase.mockResolvedValue(createSelectDb([{ id: "titular", isPrimaryContact: true }]).db);
    await expect(getPrimaryContact("familia-1")).resolves.toEqual({ id: "titular", isPrimaryContact: true });
    databaseMocks.requireDatabase.mockResolvedValue(createSelectDb([]).db);
    await expect(getPrimaryContact("familia-2")).resolves.toBeNull();

    databaseMocks.requireDatabase.mockResolvedValue(createQueuedDb([[], [{ id: "titular-legado", vinculo: "TITULAR", isPrimaryContact: false }]]).db);
    await expect(getPrimaryContact("familia-1")).resolves.toEqual({ id: "titular-legado", vinculo: "TITULAR", isPrimaryContact: false });
  });
});
