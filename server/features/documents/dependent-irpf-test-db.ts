/**
 * @description Helpers de banco fake por tabela para testes de IRPF de dependentes.
 */
import { vi } from "vitest";
import { documents } from "../../../drizzle/schema";

export function createDependentIrpfFakeDb(options: {
  peopleSelects?: unknown[][];
  documentSelects?: unknown[][];
  updated?: unknown[];
}) {
  const peopleQueue = [...(options.peopleSelects ?? [])];
  const documentQueue = [...(options.documentSelects ?? [])];
  const queues = new Map<unknown, unknown[][]>([[documents, documentQueue]]);
  const returning = vi.fn(async () => options.updated ?? []);
  const updateWhere = vi.fn(() => ({ returning }));
  const updateSet = vi.fn(() => ({ where: updateWhere }));
  const update = vi.fn(() => ({ set: updateSet }));
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => ({
      where: vi.fn(() => {
        const rows = (queues.get(table) ?? peopleQueue).shift() ?? [];
        return Object.assign(Promise.resolve(rows), {
          limit: vi.fn(() => Promise.resolve(rows)),
        });
      }),
    })),
  }));
  return { db: { select, update }, returning, updateSet };
}
