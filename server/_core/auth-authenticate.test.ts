import { SignJWT } from "jose";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { COOKIE_NAME } from "../../shared/const";

const dbMocks = vi.hoisted(() => ({}));
const sessionRepoMocks = vi.hoisted(() => ({ getActiveSessionWithUser: vi.fn() }));

vi.mock("../db", () => dbMocks);
vi.mock("./session-repository", () => sessionRepoMocks);
vi.mock("./env", () => ({ ENV: { cookieSecret: "teste-seguro" } }));

import { authenticateRequest } from "./auth";

const samplePublicUser = {
  id: 7,
  name: "Ana",
  email: "ana@lucathi.com.br",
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
    sessionRepoMocks.getActiveSessionWithUser.mockResolvedValue({ user: samplePublicUser, jti: "jti-ok" });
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
    expect(sessionRepoMocks.getActiveSessionWithUser).not.toHaveBeenCalled();
  });

  it("rejeita sessão expirada, userId não numérico e token sem jti", async () => {
    const expired = await buildCookie({ userId: 7, jti: "jti-exp" }, { expiresInSec: -60 });
    await expect(authenticateRequest(buildRequest(expired))).rejects.toMatchObject({ statusCode: 403 });
    const badUser = await buildCookie({ userId: "7", jti: "jti-bad" });
    await expect(authenticateRequest(buildRequest(badUser))).rejects.toMatchObject({ statusCode: 403 });
    const missingJti = await buildCookie({ userId: 7 });
    await expect(authenticateRequest(buildRequest(missingJti))).rejects.toMatchObject({ statusCode: 403 });
    expect(sessionRepoMocks.getActiveSessionWithUser).not.toHaveBeenCalled();
  });

  it("resolve o usuário quando a sessão está ativa", async () => {
    const cookieHeader = `${await buildCookie({ userId: 7, jti: "jti-ok" })}; outro=valor`;
    const session = await authenticateRequest(buildRequest(cookieHeader));
    expect(session.user).toBe(samplePublicUser);
    expect(session.jti).toBe("jti-ok");
    expect(sessionRepoMocks.getActiveSessionWithUser).toHaveBeenCalledWith("jti-ok", 7);
  });

  it("rejeita sessão inativa, revogada ou usuário ausente (fail-closed)", async () => {
    sessionRepoMocks.getActiveSessionWithUser.mockResolvedValue(null);
    const cookieHeader = await buildCookie({ userId: 7, jti: "jti-revogado" });
    await expect(authenticateRequest(buildRequest(cookieHeader))).rejects.toMatchObject({
      statusCode: 403,
      message: "Sessão inválida ou ausente",
    });
    expect(sessionRepoMocks.getActiveSessionWithUser).toHaveBeenCalledWith("jti-revogado", 7);
  });
});
