/**
 * @description Helper de banco em memória para testes de document-requirements.
 */
import { vi } from "vitest";
import {
  companies, companyDetails, documents, otherAssets, people, properties,
} from "../../../drizzle/schema";

export type ReqDbConfig = {
  existingDocs?: { id: string; category: string; status: string; currentVersion: number }[];
  peopleRows?: { id: string; vinculo: string; civilStatus: string | null }[];
  propertyRows?: { id: string; kind: string | null; hasRegistration: boolean }[];
  companyRows?: { id: string; isOffshore: boolean }[];
  detailRows?: { companyId: string; societaryType: string | null }[];
  assetRows?: { id: string }[];
};

export function createRequirementDb(config: ReqDbConfig) {
  const byTable = new Map<unknown, unknown[]>([
    [documents, config.existingDocs ?? []],
    [people, config.peopleRows ?? []],
    [properties, config.propertyRows ?? []],
    [companies, config.companyRows ?? []],
    [companyDetails, config.detailRows ?? []],
    [otherAssets, config.assetRows ?? []],
  ]);
  const insertValues = vi.fn(async () => undefined);
  const deleteWhere = vi.fn(async () => undefined);
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => {
      const rows = byTable.get(table) ?? [];
      return {
        where: vi.fn(() => ({
          then: (resolve: (value: unknown) => unknown) => resolve(rows),
          limit: vi.fn(async () => rows),
          orderBy: vi.fn(() => ({ then: (resolve: (value: unknown) => unknown) => resolve(rows) })),
        })),
        limit: vi.fn(async () => rows),
        then: (resolve: (value: unknown) => unknown) => resolve(rows),
      };
    }),
  }));
  return {
    db: { select, insert: vi.fn(() => ({ values: insertValues })), delete: vi.fn(() => ({ where: deleteWhere })) },
    insertValues,
    deleteWhere,
  };
}
