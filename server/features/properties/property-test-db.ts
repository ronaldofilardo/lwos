/**
 * @description Helpers de banco fake para testes de property-repository.
 */
import { vi } from "vitest";
import { documents, properties, propertyOwners } from "../../../drizzle/schema";

export type OwnerRow = {
  id: string;
  propertyId: string;
  personId: string | null;
  companyId?: string | null;
  ownershipPercentage: string;
  rightType: string;
};

export const makeOwner = (personId: string, ownershipPercentage: string): OwnerRow => ({
  id: `own-${personId}`, propertyId: "imovel-1", personId, ownershipPercentage, rightType: "PROPRIEDADE",
});

export type PropertyDbConfig = {
  propertyLimitQueue?: Record<string, unknown>[][];
  propertyRows?: Record<string, unknown>[];
  ownerRows?: OwnerRow[];
  currentOwnerRows?: OwnerRow[];
  documentRows?: { id: string }[];
  removedRows?: { id: string; propertyId: string }[];
};

export function createSimplePropertyDb(existing: OwnerRow[]) {
  const insertValues = vi.fn().mockResolvedValue(undefined);
  const deleted = existing.slice(0, 1).map(row => ({ id: row.id, propertyId: row.propertyId }));
  const tx = {
    select: vi.fn().mockReturnValue({
      from: vi.fn().mockReturnValue({
        where: vi.fn().mockResolvedValue(existing),
        limit: vi.fn().mockResolvedValue(existing.slice(0, 1)),
      }),
    }),
    insert: vi.fn().mockReturnValue({ values: insertValues }),
    update: vi.fn(),
  };
  const db = {
    transaction: vi.fn(async (operation: (innerTx: typeof tx) => Promise<unknown>) => operation(tx)),
    select: tx.select, insert: tx.insert,
    delete: vi.fn().mockReturnValue({ where: vi.fn().mockReturnValue({ returning: vi.fn().mockResolvedValue(deleted) }) }),
  };
  return { db, insertValues };
}

export function createPropertyDb(config: PropertyDbConfig = {}) {
  const insertValues = vi.fn(async () => undefined);
  const setValues = vi.fn(() => ({ where: vi.fn(async () => undefined) }));
  const update = vi.fn(() => ({ set: setValues }));
  const remove = vi.fn(() => ({ where: vi.fn(() => ({ returning: vi.fn(async () => config.removedRows ?? []) })) }));
  let propertyLimitIndex = 0;
  const rowsByTable = new Map<unknown, unknown[]>([
    [properties, config.propertyRows ?? []],
    [propertyOwners, config.ownerRows ?? []],
    [documents, config.documentRows ?? []],
  ]);
  const limitFor = (table: unknown) => {
    const queue = config.propertyLimitQueue ?? [];
    const tableLimits = new Map<unknown, () => unknown[]>([
      [properties, () => queue[propertyLimitIndex++] ?? []],
      [propertyOwners, () => config.currentOwnerRows ?? []],
    ]);
    return (tableLimits.get(table) ?? (() => []))();
  };
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => {
      const baseRows = rowsByTable.get(table) ?? [];
      const limit = vi.fn(async () => limitFor(table));
      const orderBy = vi.fn(() => ({ then: (resolve: (value: unknown) => unknown) => resolve(baseRows) }));
      return {
        limit, orderBy,
        where: vi.fn(() => ({ limit, orderBy, then: (resolve: (value: unknown) => unknown) => resolve(baseRows) })),
        then: (resolve: (value: unknown) => unknown) => resolve(baseRows),
      };
    }),
  }));
  const insert = vi.fn(() => ({ values: insertValues }));
  const transaction = vi.fn(async (operation: (innerTx: unknown) => Promise<unknown>) => operation({ select, insert, update }));
  return { db: { select, insert, update, delete: remove, transaction }, insertValues, setValues, remove };
}
