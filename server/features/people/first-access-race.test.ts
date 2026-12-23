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

const samplePerson = { id: "pessoa-1", familyId: "familia-1", fullName: "Ana Silva", email: "ana@exemplo.com" };
const sampleLink = { id: "link-1", personId: "pessoa-1", consumedAt: null };

function createDb(selectSequence: unknown[][], returningRows: { id: number }[] = []) {
  const limit = selectSequence.reduce((spy, rows) => spy.mockResolvedValueOnce(rows), vi.fn().mockResolvedValue([]));
  const select = vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where: vi.fn().mockReturnValue({ limit }) }) });
  const returning = vi.fn().mockResolvedValue(returningRows);
  const onConflictDoNothing = vi.fn().mockReturnValue({ returning });
  const insertValues = vi.fn().mockReturnValue({ onConflictDoNothing });
  const insert = vi.fn().mockReturnValue({ values: insertValues });
  const updateWhere = vi.fn().mockResolvedValue(undefined);
  const update = vi.fn().mockReturnValue({ set: vi.fn().mockReturnValue({ where: updateWhere }) });
  return { db: { select, insert, update }, insertValues, updateWhere };
}

const createCaller = () => firstAccessRouter.createCaller({ req: { ip: "127.0.0.1" } as never, res: {} as never, user: null, sessionJti: null });

describe("first-access setPassword (takeover e corrida sem 25P02)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    idMocks.createId.mockReturnValue("access-1");
    personMocks.getPersonRecord.mockResolvedValue(samplePerson);
    bcryptMocks.default.hash.mockResolvedValue("hash-novo");
  });

  it("recusa conta de equipe (SOCIO) antes do bcrypt", async () => {
    const mockDb = createDb([[sampleLink]]);
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    dbMocks.getUserByEmail.mockResolvedValue({ id: 8, role: "SOCIO", email: "ana@exemplo.com" });

    await expect(createCaller().setPassword({ token: "token-takeover-01", password: "senha12345" })).rejects.toMatchObject({ code: "CONFLICT" });
    expect(bcryptMocks.default.hash).not.toHaveBeenCalled();
    expect(mockDb.updateWhere).not.toHaveBeenCalled();
  });

  it("recusa CLIENTE de outra família (sem vínculo)", async () => {
    const mockDb = createDb([[sampleLink], []]);
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    dbMocks.getUserByEmail.mockResolvedValue({ id: 5, role: "CLIENTE", email: "ana@exemplo.com" });

    await expect(createCaller().setPassword({ token: "token-outrefam-1", password: "senha12345" })).rejects.toMatchObject({ code: "CONFLICT" });
    expect(bcryptMocks.default.hash).not.toHaveBeenCalled();
  });

  it("resolve corrida via onConflictDoNothing quando conta disputada é CLIENTE", async () => {
    const mockDb = createDb([[sampleLink], [{ id: 9, role: "CLIENTE" }]], []);
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    dbMocks.getUserByEmail.mockResolvedValue(undefined);

    await expect(createCaller().setPassword({ token: "token-corrida-0002", password: "senha12345" })).resolves.toEqual({ success: true });
    expect(mockDb.insertValues).toHaveBeenCalledWith(expect.objectContaining({ userId: 9 }));
    expect(mockDb.updateWhere).toHaveBeenCalledTimes(1);
  });

  it("rejeita corrida quando conta disputada é de equipe (ADMIN)", async () => {
    const mockDb = createDb([[sampleLink], [{ id: 11, role: "ADMIN" }]], []);
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    dbMocks.getUserByEmail.mockResolvedValue(undefined);

    await expect(createCaller().setPassword({ token: "token-corrida-0003", password: "senha12345" })).rejects.toMatchObject({ code: "CONFLICT" });
    expect(mockDb.updateWhere).not.toHaveBeenCalled();
  });
});
