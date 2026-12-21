/**
 * @description Helpers de banco fake em fila para testes de person-repository.
 */
import { vi } from "vitest";

export function createQueuedDb(selectQueue: unknown[][]) {
  const queue = [...selectQueue];
  const insertValues = vi.fn().mockResolvedValue(undefined);
  const updateWhere = vi.fn().mockResolvedValue(undefined);
  const updateSet = vi.fn().mockReturnValue({ where: updateWhere });
  const update = vi.fn().mockReturnValue({ set: updateSet });
  const deleteWhere = vi.fn().mockResolvedValue(undefined);
  const remove = vi.fn().mockReturnValue({ where: deleteWhere });
  const where = vi.fn(() => {
    const rows = queue.shift() ?? [];
    return Object.assign(Promise.resolve(rows), {
      limit: vi.fn(() => Promise.resolve(rows)),
    });
  });
  const select = vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where }) });
  const insert = vi.fn().mockReturnValue({ values: insertValues });
  const tx = { insert, update, select, delete: remove };
  const transaction = vi.fn(async (operation: (innerTx: typeof tx) => Promise<void>) => operation(tx));
  return {
    db: { select, insert, update, delete: remove, transaction },
    insertValues, update, updateSet, updateWhere, deleteWhere, transaction, select,
  };
}

export function createSelectDb(rows: Record<string, unknown>[]) {
  const limit = vi.fn().mockResolvedValue(rows.slice(0, 1));
  const result = Object.assign(Promise.resolve(rows), { limit });
  const where = vi.fn().mockReturnValue(result);
  return { db: { select: vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where }) }) }, limit, where };
}

export const titularInput = {
  familyId: "familia-1", fullName: "Ana Silva", email: "ana@lucathi.com.br",
  taxId: "52998224725", birthDate: "1990-01-01", phone: "11999998888",
  vinculo: "TITULAR", civilStatus: "CASADO", maritalRegime: "CPB",
  spouseName: "João Silva", city: "São Paulo", uf: "SP", isPrimaryContact: true,
} as never;
