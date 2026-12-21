/**
 * @description Helpers de banco fake para testes de document-repository.
 */
import { vi } from "vitest";
import { documentVersions } from "../../../drizzle/schema";

export type DocumentDbConfig = {
  documentLookup?: { id: string }[];
  documentRows?: Record<string, unknown>[];
  documentListRows?: Record<string, unknown>[];
  versionRows?: Record<string, unknown>[];
  storageRows?: { familyId: string; documentId: string }[];
};

function resolveRows(config: DocumentDbConfig, table: unknown, projection?: Record<string, unknown>) {
  const byFamilyKey = Boolean(projection && "familyId" in projection);
  const byVersionTable = table === documentVersions;
  const lookupRows = projection ? (config.documentLookup ?? []) : (config.documentRows ?? []);
  const tableRows = byVersionTable ? (config.versionRows ?? []) : lookupRows;
  return byFamilyKey ? (config.storageRows ?? []) : tableRows;
}

export function createDocumentMockDb(config: DocumentDbConfig) {
  const insertValues = vi.fn(async () => undefined);
  const select = vi.fn((projection?: Record<string, unknown>) => ({
    from: vi.fn((table: unknown) => {
      const rows = resolveRows(config, table, projection);
      const listMap = new Map<boolean, unknown[]>([
        [true, config.versionRows ?? []],
        [false, config.documentListRows ?? []],
      ]);
      const listRows = listMap.get(table === documentVersions) ?? [];
      const limit = vi.fn(async () => rows);
      const orderBy = vi.fn(() => ({ then: (resolve: (value: unknown) => unknown) => resolve(listRows) }));
      const where = vi.fn(() => ({ limit, orderBy, then: (resolve: (value: unknown) => unknown) => resolve(rows) }));
      return {
        limit, orderBy, where,
        innerJoin: vi.fn(() => ({ where })),
        then: (resolve: (value: unknown) => unknown) => resolve(listRows),
      };
    }),
  }));
  const insert = vi.fn(() => ({ values: insertValues }));
  const updateWhere = vi.fn(async () => undefined);
  const setValues = vi.fn(() => ({ where: updateWhere }));
  const update = vi.fn(() => ({ set: setValues }));
  return { db: { select, insert, update }, insertValues, setValues, updateWhere };
}
