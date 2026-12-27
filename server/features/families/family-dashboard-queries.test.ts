import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);

import { documents as documentsTable, families, people } from "../../../drizzle/schema";
import { getDashboardData } from "./family-dashboard-repository";

function createCountingDb(rowsByTable: Map<unknown, unknown[]>) {
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => {
      const rows = rowsByTable.get(table) ?? [];
      const done = vi.fn(async () => rows);
      const where = vi.fn(() => ({ orderBy: done, groupBy: done }));
      return { where, orderBy: done, groupBy: done };
    }),
  }));
  return { db: { select }, select };
}

describe("family-dashboard-repository (R-50 N+1)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("executa sempre 3 queries independentemente do número de famílias", async () => {
    const familyList = Array.from({ length: 20 }, (_, idx) => ({
      id: `fam-${idx}`,
      name: `Família ${idx}`,
      updatedAt: new Date("2026-01-01T10:00:00Z"),
    }));
    const rows = new Map<unknown, unknown[]>([
      [families, familyList],
      [people, [{ familyId: "fam-0", count: 3 }, { familyId: "fam-19", count: 2 }]],
      [documentsTable, [{ familyId: "fam-0", count: 5 }]],
    ]);
    const mock = createCountingDb(rows);
    databaseMocks.requireDatabase.mockResolvedValue(mock.db);

    const dashboard = await getDashboardData();
    expect(mock.select).toHaveBeenCalledTimes(3);
    expect(dashboard.totalFamilies).toBe(20);
    expect(dashboard.totalPeople).toBe(5);
    expect(dashboard.totalDocuments).toBe(5);
    expect(dashboard.families[0].peopleCount).toBe(3);
    expect(dashboard.families[1].peopleCount).toBe(0);
  });
});
