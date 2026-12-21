import type { Express, Request, Response } from "express";
import { COOKIE_NAME, SESSION_TTL_MS } from "../../shared/const";
import { loginWithPassword, normalizeEmail, registerUser, signSession } from "./auth";
import { getSessionCookieOptions } from "./cookies";
import { RateLimitError, checkRateLimit, resetRateLimit } from "./rateLimit";
import { createActiveSession, revokeOtherUserSessions } from "./session-repository";

function extractCredentials(body: unknown): { email: string; password: string } | null {
  if (!body || typeof body !== "object") return null;
  const record = body as Record<string, unknown>;
  if (typeof record.email !== "string" || typeof record.password !== "string") return null;
  return { email: record.email, password: record.password };
}

function extractRegistration(body: unknown): { name: string; email: string; password: string } | null {
  const credentials = extractCredentials(body);
  if (!credentials) return null;
  const name = (body as Record<string, unknown>).name;
  if (typeof name !== "string") return null;
  return { name, ...credentials };
}

async function issueActiveSessionCookie(req: Request, res: Response, userId: number): Promise<void> {
  const { token, jti, expiresAt } = await signSession(userId);
  await createActiveSession(userId, jti, expiresAt);
  await revokeOtherUserSessions(userId, jti);
  const cookieOptions = getSessionCookieOptions(req);
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_TTL_MS });
}

function respondAuthFailure(res: Response, error: unknown, status: number, fallback: string): void {
  if (error instanceof RateLimitError) {
    res.status(429).json({ error: error.message });
    return;
  }
  const message = error instanceof Error ? error.message : fallback;
  res.status(status).json({ error: message });
}

async function authenticateLoginRequest(req: Request, res: Response): Promise<void> {
  const credentials = extractCredentials(req.body);
  if (!credentials) {
    res.status(400).json({ error: "E-mail e senha são obrigatórios." });
    return;
  }
  const clientIp = req.ip ?? "unknown";
  const credentialKey = `login:cred:${clientIp}:${normalizeEmail(credentials.email)}`;
  const ipKey = `login:ip:${clientIp}`;
  try {
    checkRateLimit(credentialKey, 10);
    checkRateLimit(ipKey, 30);
    const user = await loginWithPassword(credentials.email, credentials.password);
    await issueActiveSessionCookie(req, res, user.id);
    resetRateLimit(credentialKey);
    resetRateLimit(ipKey);
    res.json({ success: true });
  } catch (error) {
    respondAuthFailure(res, error, 401, "Falha no login.");
  }
}

async function registerAccountRequest(req: Request, res: Response): Promise<void> {
  const registration = extractRegistration(req.body);
  if (!registration) {
    res.status(400).json({ error: "Nome, e-mail e senha são obrigatórios." });
    return;
  }
  try {
    checkRateLimit(`register:ip:${req.ip ?? "unknown"}`, 10);
    const user = await registerUser(registration);
    await issueActiveSessionCookie(req, res, user.id);
    res.json({ success: true });
  } catch (error) {
    respondAuthFailure(res, error, 400, "Falha no cadastro.");
  }
}

export function registerAuthRoutes(app: Express): void {
  app.post("/api/auth/login", authenticateLoginRequest);
  app.post("/auth/login", authenticateLoginRequest);
  app.post("/api/auth/register", registerAccountRequest);
  app.post("/auth/register", registerAccountRequest);
}
