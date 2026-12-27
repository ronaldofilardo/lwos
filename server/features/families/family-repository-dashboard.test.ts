import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const storagePathMocks = vi.hoisted(() => ({ resolveFamilyStorageFolder: vi.fn() }));

vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../../lib/family-storage-path", () => storagePathMocks);

import {
  documents as documentsTable,
  families,
  familyAccess,
  fileBlobs,
  people,
} from "../../../drizzle/schema";
import {
  getClientDashboardData,
  getDashboardData,
  listClientStorageFiles,
  listStorageFiles,
} from "./family-dashboard-repository";

function createDashDb(rowsByTable: Map<unknown, unknown[]>) {
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => {
      const rows = rowsByTable.get(table) ?? [];
      const orderBy = vi.fn(async () => rows);
      const groupBy = vi.fn(async () => rows);
      const where = vi.fn(() => ({
        orderBy,
        groupBy,
        then: (resolve: (value: unknown) => unknown) => resolve(rows),
      }));
      return { where, orderBy, groupBy, then: (resolve: (value: unknown) => unknown) => resolve(rows) };
    }),
  }));
  return { db: { select }, select };
}

const familyRow = { id: "fam-1", name: "Família Silva", updatedAt: new Date("2026-01-01T10:00:00Z") };

describe("family-dashboard-repository", () => {
  beforeEach(() => vi.clearAllMocks());

  it("retorna zeros quando escopo é vazio ou cliente sem vínculo", async () => {
    const emptyDb = createDashDb(new Map([[familyAccess, []]]));
    databaseMocks.requireDatabase.mockResolvedValue(emptyDb.db);
    await expect(getDashboardData([])).resolves.toEqual({
      totalFamilies: 0, totalPeople: 0, totalDocuments: 0, families: [],
    });
    await expect(getClientDashboardData(7)).resolves.toEqual({
      totalFamilies: 0, totalPeople: 0, totalDocuments: 0, families: [],
    });
  });

  it("agrega totais globais e por família", async () => {
    const rows = new Map<unknown, unknown[]>([
      [families, [familyRow]],
      [people, [{ familyId: "fam-1", count: 4 }]],
      [documentsTable, [{ familyId: "fam-1", count: 9 }]],
    ]);
    databaseMocks.requireDatabase.mockResolvedValue(createDashDb(rows).db);
    const dashboard = await getDashboardData();
    expect(dashboard.totalPeople).toBe(4);
    expect(dashboard.totalDocuments).toBe(9);
    expect(dashboard.families[0]).toMatchObject({ id: "fam-1", peopleCount: 4, documentsCount: 9 });
  });

  it("agrupa keys de storage por pasta e respeita escopo do cliente", async () => {
    const rows = new Map<unknown, unknown[]>([
      [familyAccess, [{ familyId: "fam-1" }]],
      [fileBlobs, [
        { key: "fam-1/docs/a.pdf", sizeBytes: 100 },
        { key: "fam-1/b.pdf", sizeBytes: 50 },
        { key: "fam-2/c.png", sizeBytes: null },
      ]],
    ]);
    databaseMocks.requireDatabase.mockResolvedValue(createDashDb(rows).db);
    storagePathMocks.resolveFamilyStorageFolder.mockImplementation(async (id: string) => id);

    await expect(listStorageFiles()).resolves.toEqual([
      { path: "fam-1", size: 150, isDirectory: true },
      { path: "fam-2", size: 0, isDirectory: true },
    ]);
    await expect(listStorageFiles(["fam-1", "fam-x"])).resolves.toEqual([
      { path: "fam-1", size: 150, isDirectory: true },
    ]);
    await expect(listClientStorageFiles(7)).resolves.toEqual([
      { path: "fam-1", size: 150, isDirectory: true },
    ]);
  });

  it("cliente sem vínculo não consulta fileBlobs", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createDashDb(new Map([[familyAccess, []]])).db);
    await expect(listClientStorageFiles(7)).resolves.toEqual([]);
    expect(storagePathMocks.resolveFamilyStorageFolder).not.toHaveBeenCalled();
  });
});
