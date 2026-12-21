import { beforeEach, describe, expect, it, vi } from "vitest";

const dbModuleMocks = vi.hoisted(() => ({ getDb: vi.fn() }));
vi.mock("../db", () => dbModuleMocks);

import {
  createActiveSession,
  isActiveSession,
  revokeOtherUserSessions,
  revokeSessionByJti,
} from "./session-repository";

function createSelectDb(rows: unknown[]) {
  const limit = vi.fn().mockResolvedValue(rows);
  const where = vi.fn().mockReturnValue({ limit });
  const from = vi.fn().mockReturnValue({ where });
  const select = vi.fn().mockReturnValue({ from });
  return { select, limit, where };
}

function createUpdateDb() {
  const where = vi.fn().mockResolvedValue(undefined);
  const set = vi.fn().mockReturnValue({ where });
  const update = vi.fn().mockReturnValue({ set });
  return { update, set, where };
}

function createFailingUpdateDb(err: Error) {
  const where = vi.fn().mockRejectedValue(err);
  const set = vi.fn().mockReturnValue({ where });
  const update = vi.fn().mockReturnValue({ set });
  return { update, set, where };
}

describe("session-repository", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("isActiveSession retorna false quando o banco está indisponível (fail-closed)", async () => {
    dbModuleMocks.getDb.mockResolvedValue(null);
    await expect(isActiveSession("jti-1")).resolves.toBe(false);
  });

  it("isActiveSession retorna false quando a consulta falha (fail-closed)", async () => {
    const limit = vi.fn().mockRejectedValue(new Error("boom"));
    const where = vi.fn().mockReturnValue({ limit });
    const from = vi.fn().mockReturnValue({ where });
    dbModuleMocks.getDb.mockResolvedValue({ select: vi.fn().mockReturnValue({ from }) });
    await expect(isActiveSession("jti-1")).resolves.toBe(false);
  });

  it("isActiveSession retorna false quando não encontra sessão ativa", async () => {
    dbModuleMocks.getDb.mockResolvedValue(createSelectDb([]));
    await expect(isActiveSession("jti-inativo")).resolves.toBe(false);
  });

  it("isActiveSession retorna true quando encontra sessão ativa", async () => {
    dbModuleMocks.getDb.mockResolvedValue(createSelectDb([{ id: "sess-1" }]));
    await expect(isActiveSession("jti-ativo")).resolves.toBe(true);
  });

  it("revokeSessionByJti propaga erro quando o banco está indisponível ou falha", async () => {
    dbModuleMocks.getDb.mockResolvedValueOnce(null);
    await expect(revokeSessionByJti("jti-1")).rejects.toThrow("Banco de dados indisponível.");
    dbModuleMocks.getDb.mockResolvedValueOnce(createFailingUpdateDb(new Error("write fail")));
    await expect(revokeSessionByJti("jti-1")).rejects.toThrow("Não foi possível encerrar a sessão.");
  });

  it("revokeOtherUserSessions atualiza sessões anteriores com motivo NEW_LOGIN", async () => {
    const updateDb = createUpdateDb();
    dbModuleMocks.getDb.mockResolvedValue(updateDb);
    await revokeOtherUserSessions(7, "jti-atual");
    expect(updateDb.update).toHaveBeenCalledTimes(1);
    expect(updateDb.set).toHaveBeenCalledWith(expect.objectContaining({ reason: "NEW_LOGIN" }));
  });

  it("createActiveSession insere a sessão ou falha quando o banco está indisponível", async () => {
    const values = vi.fn().mockResolvedValue(undefined);
    dbModuleMocks.getDb.mockResolvedValueOnce({ insert: vi.fn().mockReturnValue({ values }) });
    await createActiveSession(7, "jti-novo", new Date());
    expect(values).toHaveBeenCalledWith(expect.objectContaining({ userId: 7, jti: "jti-novo" }));

    dbModuleMocks.getDb.mockResolvedValueOnce(null);
    await expect(createActiveSession(7, "jti-novo", new Date())).rejects.toThrow("Banco de dados indisponível.");
  });
});
