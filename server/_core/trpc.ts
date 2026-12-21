import { NOT_ADMIN_ERR_MSG, UNAUTHED_ERR_MSG } from "@shared/const";
import { initTRPC, TRPCError } from "@trpc/server";
import type { TRPCDefaultErrorShape } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
import { logError } from "../lib/logger";
import type { TrpcContext } from "./context";

function isRateLimitError(cause: unknown): cause is Error {
  return cause instanceof Error && cause.name === "RateLimitError";
}

const ERROR_META_KEY = "data" as const;

type ErrorShape = TRPCDefaultErrorShape & {
  [ERROR_META_KEY]: TRPCDefaultErrorShape["data"] & { fields?: Record<string, string> };
};

export function formatTrpcError(opts: { shape: ErrorShape; error: TRPCError }): ErrorShape {
  const { shape, error } = opts;
  if (error.cause instanceof ZodError) {
    const issues = error.cause.issues;
    const fields = Object.fromEntries(
      issues.map(issue => [issue.path.join("."), issue.message])
    );
    return {
      ...shape,
      message: issues[0]?.message ?? "Dados inválidos.",
      [ERROR_META_KEY]: { ...shape[ERROR_META_KEY], fields },
    };
  }
  if (error.code === "INTERNAL_SERVER_ERROR") {
    logError("trpc.internal_error", {
      path: shape[ERROR_META_KEY]?.path,
      message: error.message,
    });
    return { ...shape, message: "Erro interno. Tente novamente em instantes." };
  }
  return shape;
}

const trpc = initTRPC.context<TrpcContext>().create({
  transformer: superjson,
  errorFormatter: formatTrpcError,
});

const mapRateLimitError = trpc.middleware(async ({ next }) => {
  const result = await next();
  if (!result.ok && isRateLimitError(result.error.cause)) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: result.error.cause.message,
    });
  }
  return result;
});

export const router = trpc.router;
export const publicProcedure = trpc.procedure.use(mapRateLimitError);

const requireUser = trpc.middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

export const protectedProcedure = publicProcedure.use(requireUser);

const requireAdmin = trpc.middleware(async ({ ctx, next }) => {
  if (!ctx.user || ctx.user.role !== "ADMIN") {
    throw new TRPCError({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});

export const adminProcedure = publicProcedure.use(requireAdmin);
