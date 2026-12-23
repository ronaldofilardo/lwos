import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { parse as parseCookieHeader } from "cookie";
import type { Request } from "express";
import { SignJWT, jwtVerify } from "jose";
import { ForbiddenError } from "../../shared/_core/errors";
import { COOKIE_NAME, SESSION_TTL_MS } from "../../shared/const";
import {
  BCRYPT_ROUNDS, emailSchema, normalizeEmail, passwordSchema,
} from "../../shared/validation/password-policy";
import type { User } from "../../drizzle/schema";
import { createUser, getUserByEmail, getUserById, touchLastSignedIn } from "../db";
import { ENV } from "./env";
import { isActiveSession } from "./session-repository";

export { normalizeEmail } from "../../shared/validation/password-policy";
export type SessionPayload = { userId: number; jti: string };
export type SignedSession = { token: string; jti: string; expiresAt: Date };

function getSessionSecret(): Uint8Array {
  if (!ENV.cookieSecret) {
    throw new Error("JWT_SECRET não configurado. Defina em .env.local.");
  }
  return new TextEncoder().encode(ENV.cookieSecret);
}

export async function signSession(userId: number, expiresInMs = SESSION_TTL_MS): Promise<SignedSession> {
  const expiresAt = new Date(Date.now() + expiresInMs);
  const expirationSeconds = Math.floor(expiresAt.getTime() / 1000);
  const jti = crypto.randomUUID();
  const token = await new SignJWT({ userId, jti })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setJti(jti)
    .setExpirationTime(expirationSeconds)
    .sign(getSessionSecret());
  return { token, jti, expiresAt };
}

export async function verifySession(cookieValue: string | undefined | null): Promise<SessionPayload | null> {
  if (!cookieValue) return null;
  try {
    const { payload } = await jwtVerify(cookieValue, getSessionSecret(), { algorithms: ["HS256"] });
    const { userId, jti } = payload;
    if (typeof userId !== "number" || typeof jti !== "string") return null;
    if (!(await isActiveSession(jti))) return null;
    return { userId, jti };
  } catch {
    return null;
  }
}

export async function registerUser(input: { name: string; email: string; password: string }): Promise<User> {
  const email = normalizeEmail(emailSchema.parse(input.email));
  const password = passwordSchema.parse(input.password);
  if (await getUserByEmail(email)) throw new Error("Já existe um usuário com este e-mail.");
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  return createUser({
    name: input.name.trim() || null, email, passwordHash, role: "CLIENTE", lastSignedIn: new Date(),
  });
}

export async function loginWithPassword(email: string, password: string): Promise<User> {
  const user = await getUserByEmail(normalizeEmail(email));
  if (!user) throw new Error("E-mail ou senha inválidos.");
  if (!(await bcrypt.compare(password, user.passwordHash))) throw new Error("E-mail ou senha inválidos.");
  await touchLastSignedIn(user.id);
  return user;
}

export async function authenticateRequest(req: Request): Promise<{ user: User; jti: string }> {
  const cookieHeader = req.headers.cookie;
  const cookies = cookieHeader ? new Map(Object.entries(parseCookieHeader(cookieHeader))) : new Map<string, string>();
  const session = await verifySession(cookies.get(COOKIE_NAME));
  if (!session) throw ForbiddenError("Sessão inválida ou ausente");
  const user = await getUserById(session.userId);
  if (!user) throw ForbiddenError("Usuário não encontrado");
  return { user, jti: session.jti };
}

export { registerAuthRoutes } from "./auth-routes";
