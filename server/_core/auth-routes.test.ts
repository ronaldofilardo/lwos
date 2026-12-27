import { beforeEach, describe, expect, it, vi } from "vitest";
import { COOKIE_NAME } from "../../shared/const";

const dbMocks = vi.hoisted(() => ({
  createUser: vi.fn(),
  getUserByEmail: vi.fn(),
  getUserById: vi.fn(),
  touchLastSignedIn: vi.fn(),
}));
const sessionRepoMocks = vi.hoisted(() => ({
  createActiveSession: vi.fn(),
  getActiveSessionWithUser: vi.fn(),
  revokeOtherUserSessions: vi.fn(),
  revokeSessionByJti: vi.fn(),
}));
const bcryptMocks = vi.hoisted(() => ({ hash: vi.fn(), compare: vi.fn() }));

vi.mock("../db", () => dbMocks);
vi.mock("./session-repository", () => sessionRepoMocks);
vi.mock("bcryptjs", () => ({ default: bcryptMocks }));
vi.mock("./env", () => ({ ENV: { cookieSecret: "teste-seguro" } }));

import { authenticateRequest, registerAuthRoutes } from "./auth";
import { resetRateLimits } from "./rateLimit";

const sampleUser = {
  id: 7, name: "Ana", email: "ana@lucathi.com.br", passwordHash: "hash-existente",
  role: "CLIENTE", createdAt: new Date(), updatedAt: new Date(), lastSignedIn: new Date(),
};

function resolveRoutes() {
  const app = { post: vi.fn() };
  registerAuthRoutes(app as never);
  const login = app.post.mock.calls.find(entry => entry[0] === "/api/auth/login")![1] as (req: unknown, res: unknown) => Promise<void>;
  const register = app.post.mock.calls.find(entry => entry[0] === "/api/auth/register")![1] as (req: unknown, res: unknown) => Promise<void>;
  return { login, register };
}

const createReq = (ip: string, body: Record<string, unknown>) =>
  ({ ip, body, headers: {}, hostname: "localhost", protocol: "http" }) as never;

const createRes = () => ({ status: vi.fn().mockReturnThis(), json: vi.fn(), cookie: vi.fn() });

async function repeatCalls(count: number, handler: (req: unknown, res: unknown) => Promise<void>, req: unknown, expectedStatus: number) {
  await Array.from({ length: count }).reduce<Promise<void>>(async prev => {
    await prev;
    const res = createRes();
    await handler(req, res);
    expect(res.status).toHaveBeenCalledWith(expectedStatus);
  }, Promise.resolve());
}

describe("auth rotas Express", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimits();
    sessionRepoMocks.createActiveSession.mockResolvedValue(undefined);
    sessionRepoMocks.revokeOtherUserSessions.mockResolvedValue(undefined);
    sessionRepoMocks.getActiveSessionWithUser.mockResolvedValue({ user: sampleUser, jti: "jti-ok" });
  });

  it("bloqueia login com 429 após 10 falhas", async () => {
    dbMocks.getUserByEmail.mockResolvedValue(undefined);
    const { login } = resolveRoutes();
    const req = createReq("9.9.9.9", { email: "ana@exemplo.com", password: "senha12345" });
    await repeatCalls(10, login, req, 401);
    const blocked = createRes();
    await login(req, blocked);
    expect(blocked.status).toHaveBeenCalledWith(429);
    expect(blocked.json).toHaveBeenCalledWith({ error: "Muitas tentativas. Tente novamente mais tarde." });
  });

  it("reseta contador do login após autenticação bem-sucedida", async () => {
    const { login } = resolveRoutes();
    const req = createReq("8.8.8.8", { email: "ana@exemplo.com", password: "senha12345" });
    dbMocks.getUserByEmail.mockResolvedValue(undefined);
    await repeatCalls(9, login, req, 401);
    dbMocks.getUserByEmail.mockResolvedValue(sampleUser);
    bcryptMocks.compare.mockResolvedValue(true);
    const successRes = createRes();
    await login(req, successRes);
    expect(successRes.json).toHaveBeenCalledWith({ success: true });
    dbMocks.getUserByEmail.mockResolvedValue(undefined);
    await repeatCalls(10, login, req, 401);
    const blocked = createRes();
    await login(req, blocked);
    expect(blocked.status).toHaveBeenCalledWith(429);
  });

  it("bloqueia cadastro com 429 após 10 tentativas", async () => {
    dbMocks.getUserByEmail.mockResolvedValue(sampleUser);
    const { register } = resolveRoutes();
    const req = createReq("7.7.7.7", { name: "Ana", email: "ana@exemplo.com", password: "senha12345" });
    await repeatCalls(10, register, req, 400);
    const blocked = createRes();
    await register(req, blocked);
    expect(blocked.status).toHaveBeenCalledWith(429);
  });

  it("cria sessão ativa, revoga anteriores e emite cookie válido no login", async () => {
    const { login } = resolveRoutes();
    dbMocks.getUserByEmail.mockResolvedValue(sampleUser);
    bcryptMocks.compare.mockResolvedValue(true);
    dbMocks.getUserById.mockResolvedValue(sampleUser);
    const loginRes = createRes();
    await login(createReq("6.6.6.6", { email: "ana@exemplo.com", password: "senha12345" }), loginRes);
    expect(sessionRepoMocks.createActiveSession).toHaveBeenCalledTimes(1);
    expect(sessionRepoMocks.revokeOtherUserSessions).toHaveBeenCalledTimes(1);
    expect(sessionRepoMocks.createActiveSession.mock.invocationCallOrder[0]).toBeLessThan(loginRes.cookie.mock.invocationCallOrder[0]);
    const [cookieName, token] = loginRes.cookie.mock.calls[0];
    expect(cookieName).toBe(COOKIE_NAME);
    const session = await authenticateRequest({ headers: { cookie: `${COOKIE_NAME}=${token}` } } as never);
    expect(session.user).toBe(sampleUser);
  });

  it("valida corpo ausente e responde erro genérico para falha opaca", async () => {
    const { login, register } = resolveRoutes();
    const emptyReq = { headers: {}, hostname: "localhost", protocol: "http" } as never;
    const loginRes = createRes();
    await login(emptyReq, loginRes);
    expect(loginRes.status).toHaveBeenCalledWith(400);
    const registerRes = createRes();
    await register(emptyReq, registerRes);
    expect(registerRes.status).toHaveBeenCalledWith(400);
    dbMocks.getUserByEmail.mockRejectedValue("erro-opaco");
    const opaqueRes = createRes();
    await login(createReq("4.4.4.4", { email: "a@b.com", password: "senha12345" }), opaqueRes);
    expect(opaqueRes.json).toHaveBeenCalledWith({ error: "Falha no login." });
  });
});
