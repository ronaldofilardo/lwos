import { beforeEach, describe, expect, it, vi } from "vitest";

const dbMocks = vi.hoisted(() => ({
  createUser: vi.fn(),
  getUserByEmail: vi.fn(),
  getUserById: vi.fn(),
  touchLastSignedIn: vi.fn(),
  updateUserPassword: vi.fn(),
}));
const sessionRepoMocks = vi.hoisted(() => ({
  createActiveSession: vi.fn(),
  isActiveSession: vi.fn(),
  revokeOtherUserSessions: vi.fn(),
  revokeSessionByJti: vi.fn(),
}));
const bcryptMocks = vi.hoisted(() => ({ hash: vi.fn(), compare: vi.fn() }));

vi.mock("../db", () => dbMocks);
vi.mock("./session-repository", () => sessionRepoMocks);
vi.mock("bcryptjs", () => ({ default: bcryptMocks }));
vi.mock("./env", () => ({ ENV: { cookieSecret: "" } }));

import { registerAuthRoutes } from "./auth";

const sampleUser = {
  id: 7,
  name: "Ana",
  email: "ana@lucathi.com.br",
  passwordHash: "hash",
  role: "CLIENTE",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

function resolveLoginRoute() {
  const app = { post: vi.fn() };
  registerAuthRoutes(app as never);
  const routeEntry = app.post.mock.calls.find(entry => entry[0] === "/api/auth/login");
  return routeEntry![1] as (req: unknown, res: unknown) => Promise<void>;
}

function createResponseMock() {
  return { status: vi.fn().mockReturnThis(), json: vi.fn(), cookie: vi.fn() };
}

describe("sessão sem JWT_SECRET", () => {
  beforeEach(() => vi.clearAllMocks());

  it("recusa o login com erro claro quando o segredo de sessão está vazio", async () => {
    dbMocks.getUserByEmail.mockResolvedValue(sampleUser);
    bcryptMocks.compare.mockResolvedValue(true);

    const res = createResponseMock();
    await resolveLoginRoute()(
      {
        ip: "1.2.3.4",
        body: { email: sampleUser.email, password: "senha123" },
        headers: {},
        hostname: "localhost",
        protocol: "http",
      } as never,
      res
    );

    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({
      error: "JWT_SECRET não configurado. Defina em .env.local.",
    });
    expect(res.cookie).not.toHaveBeenCalled();
  });
});
