import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const dbMocks = vi.hoisted(() => ({ getUserByEmail: vi.fn() }));
const personMocks = vi.hoisted(() => ({ getPersonRecord: vi.fn() }));
const bcryptMocks = vi.hoisted(() => ({ default: { hash: vi.fn() } }));
const idMocks = vi.hoisted(() => ({ createId: vi.fn() }));
const rateLimitMocks = vi.hoisted(() => ({ checkRateLimit: vi.fn() }));

vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../../db", () => dbMocks);
vi.mock("./person-repository", () => personMocks);
vi.mock("bcryptjs", () => bcryptMocks);
vi.mock("../_shared/ids", () => idMocks);
vi.mock("../../_core/rateLimit", () => rateLimitMocks);

import { firstAccessRouter } from "./first-access-router";

const samplePerson = { id: "pessoa-1", familyId: "familia-1", fullName: "Ana Silva", email: "ANA@exemplo.com" };
const sampleLink = { id: "link-1", personId: "pessoa-1", consumedAt: null };

function createDb(selectSequence: unknown[][], returningRows: { id: number }[] = [{ id: 3 }]) {
  const limit = selectSequence.reduce((spy, rows) => spy.mockResolvedValueOnce(rows), vi.fn().mockResolvedValue([]));
  const select = vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where: vi.fn().mockReturnValue({ limit }) }) });
  const returning = vi.fn().mockResolvedValue(returningRows);
  const onConflictDoNothing = vi.fn().mockReturnValue({ returning });
  const insertValues = vi.fn().mockReturnValue({ onConflictDoNothing });
  const insert = vi.fn().mockReturnValue({ values: insertValues });
  const updateWhere = vi.fn().mockResolvedValue(undefined);
  const update = vi.fn().mockReturnValue({ set: vi.fn().mockReturnValue({ where: updateWhere }) });
  return { db: { select, insert, update }, insertValues, onConflictDoNothing, updateWhere };
}

const createCaller = () => firstAccessRouter.createCaller({ req: { ip: "127.0.0.1" } as never, res: {} as never, user: null, sessionJti: null });

describe("first-access setPassword (conta nova e validações)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    idMocks.createId.mockReturnValue("access-1");
    personMocks.getPersonRecord.mockResolvedValue(samplePerson);
    bcryptMocks.default.hash.mockResolvedValue("hash-novo");
  });

  it("cria conta CLIENTE dentro da transação com e-mail normalizado", async () => {
    const mockDb = createDb([[sampleLink]], [{ id: 3 }]);
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    dbMocks.getUserByEmail.mockResolvedValue(undefined);

    await expect(createCaller().setPassword({ token: "token-novo-00003", password: "senha12345" })).resolves.toEqual({ success: true });
    expect(mockDb.insertValues).toHaveBeenCalledWith(expect.objectContaining({ email: "ana@exemplo.com", role: "CLIENTE", passwordHash: "hash-novo" }));
    expect(mockDb.updateWhere).toHaveBeenCalledTimes(1);
  });

  it("redefine senha de conta CLIENTE já vinculada à família", async () => {
    const mockDb = createDb([[sampleLink], [{ id: "access-1" }]]);
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    dbMocks.getUserByEmail.mockResolvedValue({ id: 5, role: "CLIENTE", email: "ana@exemplo.com" });

    await expect(createCaller().setPassword({ token: "token-existente-0001", password: "senha12345" })).resolves.toEqual({ success: true });
    expect(mockDb.updateWhere).toHaveBeenCalledTimes(2);
  });

  it("rejeita link inválido, pessoa inexistente ou sem e-mail", async () => {
    databaseMocks.requireDatabase.mockResolvedValueOnce(createDb([[]]).db);
    await expect(createCaller().setPassword({ token: "token-invalido-099", password: "senha12345" })).rejects.toMatchObject({ code: "NOT_FOUND" });

    personMocks.getPersonRecord.mockResolvedValueOnce(null);
    databaseMocks.requireDatabase.mockResolvedValueOnce(createDb([[sampleLink]]).db);
    await expect(createCaller().setPassword({ token: "token-sem-pessoa-1", password: "senha12345" })).rejects.toMatchObject({ code: "NOT_FOUND" });

    personMocks.getPersonRecord.mockResolvedValueOnce({ ...samplePerson, email: null });
    databaseMocks.requireDatabase.mockResolvedValueOnce(createDb([[sampleLink]]).db);
    await expect(createCaller().setPassword({ token: "token-sem-email-01", password: "senha12345" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});
