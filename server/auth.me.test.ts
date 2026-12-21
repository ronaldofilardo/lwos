import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";
import { appRouter } from "./routers";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createContext(user: AuthenticatedUser | null): TrpcContext {
  return {
    user,
    sessionJti: null,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: vi.fn() } as TrpcContext["res"],
  };
}

describe("auth.me", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retorna apenas campos públicos do usuário sem passwordHash", async () => {
    const lastSignedIn = new Date("2026-12-01T12:00:00Z");
    const user: AuthenticatedUser = {
      id: 42,
      name: "Ana Lucathi",
      email: "ana@lucathi.com.br",
      passwordHash: "$2a$12$supersecret",
      role: "SOCIO",
      createdAt: new Date("2025-01-01T00:00:00Z"),
      updatedAt: new Date("2026-01-01T00:00:00Z"),
      lastSignedIn,
    };

    const profile = await appRouter.createCaller(createContext(user)).auth.me();

    expect(profile).toEqual({
      id: 42,
      name: "Ana Lucathi",
      email: "ana@lucathi.com.br",
      role: "SOCIO",
      lastSignedIn,
    });
    expect(profile).not.toHaveProperty("passwordHash");
    expect(profile).not.toHaveProperty("createdAt");
    expect(profile).not.toHaveProperty("updatedAt");
  });

  it("retorna null quando não há usuário autenticado", async () => {
    const profile = await appRouter.createCaller(createContext(null)).auth.me();
    expect(profile).toBeNull();
  });
});
