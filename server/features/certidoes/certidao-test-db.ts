/**
 * @description Helpers de banco em memória para testes de certidões.
 */
import { vi } from "vitest";
import { certidoes, companies, documents, people } from "../../../drizzle/schema";

export type CertidaoDbConfig = {
  existingQueue?: string[][];
  certidaoRows?: Record<string, unknown>[];
  peopleRows?: { id: string; name: string }[];
  companyRows?: { id: string; name: string; isOffshore?: boolean }[];
  documentRows?: { id: string; currentVersion: number; updatedAt: Date }[];
  conflict?: boolean;
};

export function createCertidaoMockDb(config: CertidaoDbConfig) {
  let existingIndex = 0;
  const pickRows = (table: unknown, projection?: Record<string, unknown>): unknown[] => {
    const tableMap = new Map<unknown, () => unknown[]>([
      [certidoes, () => {
        const useQueue = Boolean(projection && "type" in projection);
        const queued = ((config.existingQueue ?? [])[existingIndex] ?? []).map(type => ({ type }));
        existingIndex += Number(useQueue);
        return useQueue ? queued : (config.certidaoRows ?? []);
      }],
      [people, () => config.peopleRows ?? []],
      [companies, () => config.companyRows ?? []],
      [documents, () => config.documentRows ?? []],
    ]);
    return (tableMap.get(table) ?? (() => []))();
  };

  const select = vi.fn((projection?: Record<string, unknown>) => ({
    from: vi.fn((table: unknown) => {
      const rows = () => pickRows(table, projection);
      const limit = vi.fn(async () => rows());
      return {
        limit,
        orderBy: vi.fn(() => ({ then: (resolve: (value: unknown) => unknown) => resolve(rows()) })),
        where: vi.fn(() => ({
          limit,
          orderBy: vi.fn(() => ({ then: (resolve: (value: unknown) => unknown) => resolve(rows()) })),
          then: (resolve: (value: unknown) => unknown) => resolve(rows()),
        })),
        then: (resolve: (value: unknown) => unknown) => resolve(rows()),
      };
    }),
  }));

  const returningRows = config.conflict ? [] : [{ id: "cert-inserted" }];
  const certidaoValues = vi.fn(() => ({ onConflictDoNothing: vi.fn(() => ({ returning: vi.fn(async () => returningRows) })) }));
  const documentValues = vi.fn(async () => undefined);
  const insertTableMap = new Map<unknown, unknown>([
    [certidoes, { values: certidaoValues }],
  ]);
  const insert = vi.fn((table: unknown) => insertTableMap.get(table) ?? { values: documentValues });
  const set = vi.fn(() => ({ where: vi.fn(async () => undefined) }));
  const update = vi.fn(() => ({ set }));
  const transaction = vi.fn(async (operation: (tx: unknown) => Promise<void>) => {
    await operation({ insert, update });
  });

  return { db: { select, insert, update, transaction }, certidaoValues, documentValues, set, transaction };
}
