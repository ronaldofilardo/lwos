/**
 * @description Repositório de demais ativos: exclusão com arquivamento de documentos.
 * @see server/features/assets/assets-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idMocks);

import { documents, otherAssets } from "../../../drizzle/schema";
import { removeAssetRecord } from "./assets-repository";

type AssetDbConfig = { assetRows?: Record<string, unknown>[]; documentRows?: { id: string }[] };

function assetDb(config: AssetDbConfig = {}) {
  const byTable = new Map<unknown, unknown[]>([
    [otherAssets, config.assetRows ?? []],
    [documents, config.documentRows ?? []],
  ]);
  const insertValues = vi.fn(async () => undefined);
  const setValues = vi.fn(() => ({ where: vi.fn(async () => undefined) }));
  const update = vi.fn(() => ({ set: setValues }));
  const deleteValues = vi.fn(() => ({ where: vi.fn(async () => undefined) }));
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => {
      const rows = byTable.get(table) ?? [];
      const limit = vi.fn(async () => rows.slice(0, 1));
      const orderBy = vi.fn(() => ({ then: (resolve: (value: unknown) => unknown) => resolve(rows) }));
      return {
        limit, orderBy,
        where: vi.fn(() => ({ limit, orderBy, then: (resolve: (value: unknown) => unknown) => resolve(rows) })),
        then: (resolve: (value: unknown) => unknown) => resolve(rows),
      };
    }),
  }));
  const insert = vi.fn(() => ({ values: insertValues }));
  return { db: { select, insert, update, delete: deleteValues }, setValues, deleteValues };
}

const asset = {
  id: "ativo-1", familyId: "fam-1", category: "INVESTIMENTOS",
  description: "Conta XP", declaredValue: "150000.00", ownerPersonId: "p1", notes: null,
};

describe("assets-repository — remove", () => {
  beforeEach(() => vi.clearAllMocks());

  it("falha ao excluir ativo de outra família ou inexistente", async () => {
    const missing = assetDb({ assetRows: [] });
    databaseMocks.requireDatabase.mockResolvedValue(missing.db);
    await expect(removeAssetRecord("fam-1", "sumido")).rejects.toThrow("Ativo não encontrado nesta família.");
  });

  it("sem documentos: exclui o ativo direto", async () => {
    const { db, deleteValues } = assetDb({ assetRows: [asset], documentRows: [] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(removeAssetRecord("fam-1", "ativo-1")).resolves.toEqual({ archivedDocuments: 0 });
    expect(deleteValues).toHaveBeenCalled();
  });

  it("com documentos: arquiva como DISPENSADO e depois exclui", async () => {
    const { db, setValues, deleteValues } = assetDb({
      assetRows: [asset],
      documentRows: [{ id: "doc-1" }, { id: "doc-2" }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(removeAssetRecord("fam-1", "ativo-1")).resolves.toEqual({ archivedDocuments: 2 });
    expect(setValues).toHaveBeenCalledWith({ status: "DISPENSADO" });
    expect(setValues).toHaveBeenCalledTimes(2);
    expect(deleteValues).toHaveBeenCalled();
  });
});
