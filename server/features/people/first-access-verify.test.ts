import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const dbMocks = vi.hoisted(() => ({ getUserByEmail: vi.fn() }));
const personMocks = vi.hoisted(() => ({ getPersonRecord: vi.fn() }));
const rateLimitMocks = vi.hoisted(() => ({ checkRateLimit: vi.fn() }));

vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../../db", () => dbMocks);
vi.mock("./person-repository", () => personMocks);
vi.mock("../../_core/rateLimit", () => rateLimitMocks);

import { firstAccessRouter } from "./first-access-router";

const samplePerson = { id: "pessoa-1", familyId: "familia-1", fullName: "Ana Silva", email: "ana@exemplo.com" };
const sampleLink = { id: "link-1", personId: "pessoa-1", consumedAt: null };

function createSelectDb(rows: unknown[]) {
  const limit = vi.fn().mockResolvedValue(rows);
  const where = vi.fn().mockReturnValue({ limit });
  const from = vi.fn().mockReturnValue({ where });
  return { select: vi.fn().mockReturnValue({ from }) };
}

const createCaller = () => firstAccessRouter.createCaller({ req: {} as never, res: {} as never, user: null, sessionJti: null });

describe("first-access verifyToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    rateLimitMocks.checkRateLimit.mockReturnValue(undefined);
    personMocks.getPersonRecord.mockResolvedValue(samplePerson);
  });

  it("retorna dados da pessoa para um link válido", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createSelectDb([sampleLink]));
    await expect(createCaller().verifyToken({ token: "token-valido-0001" })).resolves.toEqual({
      personId: "pessoa-1", fullName: "Ana Silva", email: "ana@exemplo.com",
    });
  });

  it("retorna email null quando a pessoa não possui e-mail", async () => {
    personMocks.getPersonRecord.mockResolvedValue({ ...samplePerson, email: null });
    databaseMocks.requireDatabase.mockResolvedValue(createSelectDb([sampleLink]));
    await expect(createCaller().verifyToken({ token: "token-sememail-002" })).resolves.toEqual({
      personId: "pessoa-1", fullName: "Ana Silva", email: null,
    });
  });

  it("rejeita link inválido ou expirado com NOT_FOUND", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createSelectDb([]));
    await expect(createCaller().verifyToken({ token: "token-invalido-099" })).rejects.toMatchObject({
      code: "NOT_FOUND",
      message: "Link inválido, expirado ou já utilizado.",
    });
  });

  it("rejeita quando a pessoa do link não existe", async () => {
    personMocks.getPersonRecord.mockResolvedValue(null);
    databaseMocks.requireDatabase.mockResolvedValue(createSelectDb([sampleLink]));
    await expect(createCaller().verifyToken({ token: "token-sem-pessoa-3" })).rejects.toMatchObject({
      code: "NOT_FOUND",
      message: "Pessoa não encontrada.",
    });
  });
});
