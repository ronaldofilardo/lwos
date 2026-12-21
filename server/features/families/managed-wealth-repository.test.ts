import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);

import {
  companyDetails,
  familyAccess,
  otherAssets,
  projects,
  properties,
} from "../../../drizzle/schema";
import { getClientManagedWealth, getManagedWealth } from "./managed-wealth-repository";

function createWealthDb(rowsByTable: Map<unknown, unknown[]>) {
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => {
      const rows = rowsByTable.get(table) ?? [];
      const chain = {
        where: vi.fn(async () => rows),
        then: (resolve: (value: unknown) => unknown) => resolve(rows),
      };
      return { ...chain, innerJoin: vi.fn(() => chain) };
    }),
  }));
  return { db: { select }, select };
}

describe("managed-wealth-repository (V-005)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("devolve zeros quando escopo é vazio", async () => {
    const emptyDb = createWealthDb(new Map());
    databaseMocks.requireDatabase.mockResolvedValue(emptyDb.db);
    await expect(getManagedWealth([])).resolves.toEqual({
      properties: 0, companies: 0, otherAssets: 0, total: 0,
    });
    expect(emptyDb.select).not.toHaveBeenCalled();
  });

  it("soma imóveis, balanço das sociedades (computeEstimatedValue) e demais ativos", async () => {
    const rows = new Map<unknown, unknown[]>([
      [projects, [{ familyId: "fam-1", status: "ATIVO" }, { familyId: "fam-2", status: "CONCLUIDO" }]],
      [properties, [{ marketValue: "1500000.50" }]],
      [companyDetails, [{
        cashAndEquivalents: "300000.25",
        taxLiabilities: "50000.00",
      }]],
      [otherAssets, [{ declaredValue: 49000 }]],
    ]);
    databaseMocks.requireDatabase.mockResolvedValue(createWealthDb(rows).db);

    await expect(getManagedWealth()).resolves.toEqual({
      properties: 1500000.5,
      companies: 250000.25,
      otherAssets: 49000,
      total: 1799000.75,
    });
  });

  it("apura patrimônio do cliente usando as famílias vinculadas", async () => {
    const rows = new Map<unknown, unknown[]>([
      [familyAccess, [{ familyId: "fam-1" }]],
      [projects, [{ familyId: "fam-1", status: "ATIVO" }]],
      [properties, [{ marketValue: 100 }]],
      [companyDetails, []],
      [otherAssets, [{ declaredValue: "25.10" }]],
    ]);
    databaseMocks.requireDatabase.mockResolvedValue(createWealthDb(rows).db);

    await expect(getClientManagedWealth(7)).resolves.toEqual({
      properties: 100,
      companies: 0,
      otherAssets: 25.1,
      total: 125.1,
    });
  });
});
