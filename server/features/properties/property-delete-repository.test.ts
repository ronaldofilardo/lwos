import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);

import { removePropertyRecord } from "./property-delete-repository";

function createTxDb(selectResults: unknown[][]) {
  const limit = selectResults.reduce((spy, rows) => spy.mockResolvedValueOnce(rows), vi.fn().mockResolvedValue([]));
  const whereSelect = vi.fn().mockReturnValue({ limit, then: (resolve: (value: unknown) => unknown) => resolve(selectResults[2] ?? []) });
  const select = vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where: whereSelect }) });
  const updateWhere = vi.fn().mockResolvedValue(undefined);
  const update = vi.fn().mockReturnValue({ set: vi.fn().mockReturnValue({ where: updateWhere }) });
  const deleteWhere = vi.fn().mockResolvedValue(undefined);
  const remove = vi.fn().mockReturnValue({ where: deleteWhere });
  const tx = { select, update, delete: remove };
  const transaction = vi.fn(async (cb: (client: typeof tx) => Promise<unknown>) => cb(tx));
  return { db: { transaction }, transaction, updateWhere, deleteWhere };
}

describe("property-delete-repository", () => {
  beforeEach(() => vi.clearAllMocks());

  it("executa exclusão em transação arquivando documentos vinculados", async () => {
    const mockDb = createTxDb([[{ id: "im-1" }], [], [{ id: "doc-1" }]]);
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);

    await expect(removePropertyRecord("fam-1", "im-1")).resolves.toEqual({ archivedDocuments: 1 });
    expect(mockDb.transaction).toHaveBeenCalledTimes(1);
    expect(mockDb.updateWhere).toHaveBeenCalledTimes(1);
    expect(mockDb.deleteWhere).toHaveBeenCalledTimes(1);
  });

  it("lança NOT_FOUND quando imóvel não existe e CONFLICT quando há titularidade", async () => {
    databaseMocks.requireDatabase.mockResolvedValueOnce(createTxDb([[]]).db);
    await expect(removePropertyRecord("fam-1", "sumido")).rejects.toMatchObject({ code: "NOT_FOUND" });

    databaseMocks.requireDatabase.mockResolvedValueOnce(createTxDb([[{ id: "im-1" }], [{ id: "own-1" }]]).db);
    await expect(removePropertyRecord("fam-1", "im-1")).rejects.toMatchObject({ code: "CONFLICT" });
  });
});
