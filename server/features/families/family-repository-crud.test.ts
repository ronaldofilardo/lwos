import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idsMocks = vi.hoisted(() => ({ createId: vi.fn() }));

vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idsMocks);

import {
  families,
  familyAccess,
  people,
  projectObjectives,
  projects,
} from "../../../drizzle/schema";
import {
  createFamilyRecord,
  getFamilyRecord,
  listFamilyRecords,
} from "./family-repository";

function createQueryDb(rowsByTable: Map<unknown, unknown[]>) {
  const insertCalls: { table: unknown; payload: unknown }[] = [];
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => {
      const rows = rowsByTable.get(table) ?? [];
      const limit = vi.fn(async () => rows);
      const orderBy = vi.fn(async () => rows);
      const where = vi.fn(() => ({
        limit,
        orderBy,
        then: (resolve: (value: unknown) => unknown) => resolve(rows),
      }));
      return { limit, where, orderBy };
    }),
  }));
  const insert = vi.fn((table: unknown) => ({
    values: vi.fn(async (payload: unknown) => {
      insertCalls.push({ table, payload });
    }),
  }));
  const transaction = vi.fn(async (op: (tx: unknown) => Promise<void>) => op({ insert }));
  return { db: { select, insert, transaction }, insertCalls, transaction };
}

const familyRow = { id: "fam-1", name: "Família Silva", updatedAt: new Date("2026-01-01T10:00:00Z") };

describe("family-repository CRUD", () => {
  beforeEach(() => vi.clearAllMocks());

  it("cria família, projeto e objetivos na mesma transação", async () => {
    const mockDb = createQueryDb(new Map());
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    idsMocks.createId.mockReturnValueOnce("fam-9").mockReturnValueOnce("proj-9").mockReturnValue("obj-id");

    await expect(
      createFamilyRecord({ name: "Projeto Novo", objectives: ["PROTECAO_PATRIMONIAL", "FILANTROPIA"] } as never, 7)
    ).resolves.toEqual({ familyId: "fam-9", projectId: "proj-9" });

    expect(mockDb.transaction).toHaveBeenCalledTimes(1);
    expect(mockDb.insertCalls).toHaveLength(3);
    expect(mockDb.insertCalls[0].table).toBe(families);
    expect(mockDb.insertCalls[1].table).toBe(projects);
    expect(mockDb.insertCalls[2].table).toBe(projectObjectives);
  });

  it("retorna vazio quando não há famílias", async () => {
    const mockDb = createQueryDb(new Map([[families, []]]));
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    await expect(listFamilyRecords()).resolves.toEqual([]);
  });

  it("marca acesso de cliente, status e titular na listagem", async () => {
    const rows = new Map<unknown, unknown[]>([
      [families, [familyRow, { ...familyRow, id: "fam-2" }]],
      [familyAccess, [{ familyId: "fam-2" }]],
      [projects, [{ familyId: "fam-1", status: "ATIVO" }, { familyId: "fam-2", status: "SUSPENSO" }]],
      [people, [{ familyId: "fam-1", fullName: "Ana Silva", email: "ana@x.com", phone: "11999998888" }]],
    ]);
    databaseMocks.requireDatabase.mockResolvedValue(createQueryDb(rows).db);

    const records = await listFamilyRecords();
    expect(records[0]).toMatchObject({ id: "fam-1", hasClientAccess: false, status: "ATIVO", titularName: "Ana Silva" });
    expect(records[1]).toMatchObject({ id: "fam-2", hasClientAccess: true, status: "SUSPENSO", titularName: null });
  });

  it("retorna família com objetivos ou null quando ausente", async () => {
    const foundRows = new Map<unknown, unknown[]>([
      [families, [familyRow]],
      [projects, [{ id: "proj-1", familyId: "fam-1", status: "ATIVO" }]],
      [projectObjectives, [{ objective: "PROTECAO_PATRIMONIAL" }]],
    ]);
    databaseMocks.requireDatabase.mockResolvedValueOnce(createQueryDb(foundRows).db);
    await expect(getFamilyRecord("fam-1")).resolves.toMatchObject({
      id: "fam-1",
      status: "ATIVO",
      objectives: ["PROTECAO_PATRIMONIAL"],
    });

    databaseMocks.requireDatabase.mockResolvedValueOnce(createQueryDb(new Map([[families, []]])).db);
    await expect(getFamilyRecord("fam-x")).resolves.toBeNull();
  });
});
