import { beforeEach, describe, expect, it, vi } from "vitest";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

const sessionRepoMocks = vi.hoisted(() => ({ revokeSessionByJti: vi.fn() }));
vi.mock("./_core/session-repository", () => sessionRepoMocks);

import { appRouter } from "./routers";

type CookieCall = { name: string; options: Record<string, unknown> };
type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(): {
  ctx: TrpcContext;
  clearedCookies: CookieCall[];
  clearCookieSpy: ReturnType<typeof vi.fn>;
} {
  const clearedCookies: CookieCall[] = [];
  const clearCookieSpy = vi.fn((name: string, options: Record<string, unknown>) => {
    clearedCookies.push({ name, options });
  });
  const user: AuthenticatedUser = {
    id: 1,
    name: "Sample User",
    email: "sample@example.com",
    passwordHash: "secret-hash",
    role: "CLIENTE",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };
  const ctx: TrpcContext = {
    user,
    sessionJti: "jti-teste-123",
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: clearCookieSpy } as TrpcContext["res"],
  };
  return { ctx, clearedCookies, clearCookieSpy };
}

describe("auth.logout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionRepoMocks.revokeSessionByJti.mockResolvedValue(undefined);
  });

  it("revoga o jti antes de limpar o cookie e retorna sucesso", async () => {
    const { ctx, clearedCookies, clearCookieSpy } = createAuthContext();
    const result = await appRouter.createCaller(ctx).auth.logout();

    expect(result).toEqual({ success: true });
    expect(sessionRepoMocks.revokeSessionByJti).toHaveBeenCalledWith("jti-teste-123", "LOGOUT");
    expect(sessionRepoMocks.revokeSessionByJti.mock.invocationCallOrder[0]).toBeLessThan(
      clearCookieSpy.mock.invocationCallOrder[0]
    );
    expect(clearedCookies).toHaveLength(1);
    expect(clearedCookies[0]?.name).toBe(COOKIE_NAME);
    expect(clearedCookies[0]?.options).toMatchObject({
      maxAge: -1,
      secure: true,
      sameSite: "lax",
      httpOnly: true,
      path: "/",
    });
  });

  it("propaga erro do banco e não limpa o cookie quando a revogação falha", async () => {
    sessionRepoMocks.revokeSessionByJti.mockRejectedValue(new Error("Falha ao revogar."));
    const { ctx, clearCookieSpy } = createAuthContext();

    await expect(appRouter.createCaller(ctx).auth.logout()).rejects.toThrow("Falha ao revogar.");
    expect(clearCookieSpy).not.toHaveBeenCalled();
  });

  it("não tenta revogar quando não há sessão ativa", async () => {
    const ctx: TrpcContext = {
      user: null,
      sessionJti: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: vi.fn() } as TrpcContext["res"],
    };

    await expect(appRouter.createCaller(ctx).auth.logout()).resolves.toEqual({ success: true });
    expect(sessionRepoMocks.revokeSessionByJti).not.toHaveBeenCalled();
  });
});
