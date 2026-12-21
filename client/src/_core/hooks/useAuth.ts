import { trpc } from "@/lib/trpc";
import { TRPCClientError } from "@trpc/client";
import { useCallback, useMemo, useState } from "react";

async function postAuthRequest(
  url: string,
  body: Record<string, string>,
  fallbackError: string,
): Promise<{ ok: boolean; error: string | null }> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });
    const payload = (await res.json().catch(() => ({}))) as { error?: string };
    if (!res.ok) return { ok: false, error: payload.error ?? fallbackError };
    return { ok: true, error: null };
  } catch {
    return { ok: false, error: "Erro de conexão. Tente novamente." };
  }
}

export function useAuth() {
  const trpcUtils = trpc.useUtils();
  const [authError, setAuthError] = useState<string | null>(null);
  const [authPending, setAuthPending] = useState(false);

  const meQuery = trpc.auth.me.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });

  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      trpcUtils.auth.me.setData(undefined, null);
    },
  });

  const logout = useCallback(async () => {
    try {
      await logoutMutation.mutateAsync();
    } catch (error: unknown) {
      if (error instanceof TRPCClientError && error.data?.code === "UNAUTHORIZED") return;
      throw error;
    } finally {
      trpcUtils.auth.me.setData(undefined, null);
      await trpcUtils.auth.me.invalidate();
    }
  }, [logoutMutation, trpcUtils]);

  const authenticate = useCallback(
    async (url: string, body: Record<string, string>, fallbackError: string) => {
      setAuthError(null);
      setAuthPending(true);
      try {
        const result = await postAuthRequest(url, body, fallbackError);
        if (!result.ok) {
          setAuthError(result.error);
          return false;
        }
        await trpcUtils.auth.me.invalidate();
        return true;
      } finally {
        setAuthPending(false);
      }
    },
    [trpcUtils],
  );

  const login = useCallback(
    (email: string, password: string) =>
      authenticate("/api/auth/login", { email, password }, "Falha no login."),
    [authenticate],
  );

  const register = useCallback(
    (name: string, email: string, password: string) =>
      authenticate("/api/auth/register", { name, email, password }, "Falha no cadastro."),
    [authenticate],
  );

  const state = useMemo(
    () => ({
      user: meQuery.data ?? null,
      loading: meQuery.isLoading || logoutMutation.isPending,
      error: meQuery.error ?? logoutMutation.error ?? null,
      isAuthenticated: Boolean(meQuery.data),
    }),
    [meQuery.data, meQuery.error, meQuery.isLoading, logoutMutation.error, logoutMutation.isPending],
  );

  return {
    ...state,
    refresh: () => meQuery.refetch(),
    logout, login, register, authError, authPending,
  };
}
