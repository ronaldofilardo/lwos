/**
 * @description Helpers de banco fake para testes de company-repository.
 */
import { vi } from "vitest";
import { companies, propertyOwners } from "../../../drizzle/schema";

export type StakeholderRow = {
  id: string;
  companyId: string;
  personId: string | null;
  externalName: string | null;
  percentage: string;
};

export const stakeholder = (
  id: string,
  percentage: string,
  personId: string | null = null,
  externalName: string | null = null
): StakeholderRow => ({ id, companyId: "hold-1", personId, externalName, percentage });

export type FullCompanyDbConfig = {
  companyRows?: Record<string, unknown>[];
  stakeholderRows?: StakeholderRow[];
  currentRows?: StakeholderRow[];
  removedRows?: { id: string; companyId: string }[];
  propertyOwnerRows?: { companyId: string; propertyCount: number; propertyValue: string | null }[];
};

export function createCompanyMockDb(existing: StakeholderRow[]) {
  const insertValues = vi.fn().mockResolvedValue(undefined);
  const execute = vi.fn().mockResolvedValue([{ acquired: true }]);
  const tx = {
    select: vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where: vi.fn().mockResolvedValue(existing) }) }),
    insert: vi.fn().mockReturnValue({ values: insertValues }),
    execute,
  };
  return {
    db: {
      transaction: vi.fn(async (operation: (innerTx: typeof tx) => Promise<unknown>) => operation(tx)),
      select: tx.select, insert: tx.insert, execute,
    },
    insertValues,
  };
}

export function createFullCompanyDb(config: FullCompanyDbConfig = {}) {
  const insertValues = vi.fn(async () => undefined);
  const setValues = vi.fn(() => ({ where: vi.fn(async () => undefined) }));
  const update = vi.fn(() => ({ set: setValues }));
  const returning = vi.fn(async () => config.removedRows ?? []);
  const removeWhere = vi.fn(() => ({ returning }));
  const remove = vi.fn(() => ({ where: removeWhere }));

  const rowsByTable = new Map<unknown, unknown[]>([
    [propertyOwners, config.propertyOwnerRows ?? []],
    [companies, config.companyRows ?? []],
  ]);
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => {
      const baseRows = rowsByTable.get(table) ?? (config.stakeholderRows ?? []);
      const limitRows = table === companies ? baseRows : (config.currentRows ?? []);
      const limit = vi.fn(async () => limitRows);
      const leftJoin = vi.fn(() => ({ where: vi.fn(() => ({ then: (resolve: (value: unknown) => unknown) => resolve(baseRows) })) }));
      const groupBy = vi.fn(() => ({ then: (resolve: (value: unknown) => unknown) => resolve(baseRows) }));
      const innerJoin = vi.fn(() => ({ where: vi.fn(() => ({ groupBy })), groupBy }));
      return {
        limit, leftJoin, innerJoin,
        where: vi.fn(() => ({ limit, leftJoin, then: (resolve: (value: unknown) => unknown) => resolve(baseRows) })),
        then: (resolve: (value: unknown) => unknown) => resolve(baseRows),
      };
    }),
  }));
  const insert = vi.fn(() => ({ values: insertValues }));
  const execute = vi.fn().mockResolvedValue([{ acquired: true }]);
  const transaction = vi.fn(async (operation: (innerTx: unknown) => Promise<unknown>) =>
    operation({ select, insert, update, execute })
  );
  return { db: { select, insert, update, delete: remove, transaction, execute }, insertValues, setValues, remove, removeWhere, transaction };
}
