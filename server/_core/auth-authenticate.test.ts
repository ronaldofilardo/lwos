import { SignJWT } from "jose";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { COOKIE_NAME } from "../../shared/const";

const dbMocks = vi.hoisted(() => ({ getUserById: vi.fn() }));
const sessionRepoMocks = vi.hoisted(() => ({ isActiveSession: vi.fn() }));

vi.mock("../db", () => dbMocks);
vi.mock("./session-repository", () => sessionRepoMocks);
vi.mock("./env", () => ({ ENV: { cookieSecret: "teste-seguro" } }));

import { authenticateRequest } from "./auth";

const sampleUser = {
  id: 7,
  name: "Ana",
  email: "ana@lucathi.com.br",
  passwordHash: "hash-existente",
  role: "CLIENTE",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

async function buildCookie(
  payload: Record<string, unknown>,
  options: { secret?: string; expiresInSec?: number } = {}
) {
  const key = new TextEncoder().encode(options.secret ?? "teste-seguro");
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setExpirationTime(Math.floor(Date.now() / 1000) + (options.expiresInSec ?? 60))
    .sign(key);
  return `${COOKIE_NAME}=${token}`;
}

function buildRequest(cookieHeader = "") {
  return { headers: Object.fromEntries([["cookie", cookieHeader]]) } as never;
}

describe("authenticateRequest", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionRepoMocks.isActiveSession.mockResolvedValue(true);
  });

  it("rejeita requisição sem cookie, token corrompido ou assinado com outra chave", async () => {
    await expect(authenticateRequest({ headers: {} } as never)).rejects.toMatchObject({
      statusCode: 403,
      message: "Sessão inválida ou ausente",
    });
    await expect(authenticateRequest(buildRequest(`${COOKIE_NAME}=lixo`))).rejects.toMatchObject({
      statusCode: 403,
    });
    const forged = await buildCookie({ userId: 7, jti: "jti-1" }, { secret: "outra-chave" });
    await expect(authenticateRequest(buildRequest(forged))).rejects.toMatchObject({
      statusCode: 403,
    });
    expect(dbMocks.getUserById).not.toHaveBeenCalled();
  });

  it("rejeita sessão expirada, userId não numérico e token sem jti", async () => {
    const expired = await buildCookie({ userId: 7, jti: "jti-exp" }, { expiresInSec: -60 });
    await expect(authenticateRequest(buildRequest(expired))).rejects.toMatchObject({ statusCode: 403 });
    const badUser = await buildCookie({ userId: "7", jti: "jti-bad" });
    await expect(authenticateRequest(buildRequest(badUser))).rejects.toMatchObject({ statusCode: 403 });
    const missingJti = await buildCookie({ userId: 7 });
    await expect(authenticateRequest(buildRequest(missingJti))).rejects.toMatchObject({ statusCode: 403 });
    expect(sessionRepoMocks.isActiveSession).not.toHaveBeenCalled();
  });

  it("resolve o usuário quando a sessão está ativa", async () => {
    dbMocks.getUserById.mockResolvedValue(sampleUser);
    const cookieHeader = `${await buildCookie({ userId: 7, jti: "jti-ok" })}; outro=valor`;
    const session = await authenticateRequest(buildRequest(cookieHeader));
    expect(session.user).toBe(sampleUser);
    expect(session.jti).toBe("jti-ok");
    expect(sessionRepoMocks.isActiveSession).toHaveBeenCalledWith("jti-ok");
  });

  it("rejeita sessão válida quando usuário não existe mais", async () => {
    dbMocks.getUserById.mockResolvedValue(undefined);
    const cookieHeader = await buildCookie({ userId: 999, jti: "jti-ghost" });
    await expect(authenticateRequest(buildRequest(cookieHeader))).rejects.toMatchObject({
      statusCode: 403,
      message: "Usuário não encontrado",
    });
  });

  it("rejeita sessão inativa ou revogada (fail-closed)", async () => {
    dbMocks.getUserById.mockResolvedValue(sampleUser);
    sessionRepoMocks.isActiveSession.mockResolvedValue(false);
    const cookieHeader = await buildCookie({ userId: 7, jti: "jti-revogado" });
    await expect(authenticateRequest(buildRequest(cookieHeader))).rejects.toMatchObject({
      statusCode: 403,
    });
    expect(sessionRepoMocks.isActiveSession).toHaveBeenCalledWith("jti-revogado");
  });
});
