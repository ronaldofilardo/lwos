import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idsMocks = vi.hoisted(() => ({ createId: vi.fn() }));

vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idsMocks);

import {
  createProposalRecord,
  getProposalRecord,
  listProposalRecords,
} from "./proposal-repository";

function createSelectInsertDb(rows: Record<string, unknown>[] = []) {
  const insertValues = vi.fn(async () => undefined);
  const orderBy = vi.fn(async () => rows);
  const limit = vi.fn(async () => rows);
  const where = vi.fn(() => ({ orderBy, limit }));
  const from = vi.fn(() => ({ where, limit, orderBy }));
  const select = vi.fn(() => ({ from }));
  const insert = vi.fn(() => ({ values: insertValues }));
  return { db: { select, insert }, insertValues };
}

describe("proposal-repository CRUD", () => {
  beforeEach(() => vi.clearAllMocks());

  it("cria a proposta com valor formatado e status ENVIADA", async () => {
    const { db, insertValues } = createSelectInsertDb();
    databaseMocks.requireDatabase.mockResolvedValue(db);
    idsMocks.createId.mockReturnValue("prop-1");

    await expect(
      createProposalRecord({
        familyId: "fam-1",
        scopeDescription: "Escopo completo",
        proposedValue: 1234.5,
      })
    ).resolves.toBe("prop-1");

    expect(insertValues).toHaveBeenCalledWith({
      id: "prop-1",
      familyId: "fam-1",
      scopeDescription: "Escopo completo",
      proposedValue: "1234.50",
      status: "ENVIADA",
    });
  });

  it("lista propostas da família", async () => {
    const { db } = createSelectInsertDb([{ id: "prop-1" }, { id: "prop-2" }]);
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(listProposalRecords("fam-1")).resolves.toHaveLength(2);
  });

  it("retorna proposta existente ou null quando ausente", async () => {
    databaseMocks.requireDatabase.mockResolvedValueOnce(createSelectInsertDb([{ id: "prop-1" }]).db);
    await expect(getProposalRecord("prop-1")).resolves.toEqual({ id: "prop-1" });

    databaseMocks.requireDatabase.mockResolvedValueOnce(createSelectInsertDb([]).db);
    await expect(getProposalRecord("prop-x")).resolves.toBeNull();
  });
});
