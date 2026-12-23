import type { Express, Request, Response } from "express";
import { COOKIE_NAME, SESSION_TTL_MS } from "../../shared/const";
import { loginSchema, normalizeEmail, registerSchema } from "../../shared/validation/password-policy";
import { loginWithPassword, registerUser, signSession } from "./auth";
import { getSessionCookieOptions } from "./cookies";
import { RateLimitError, checkRateLimit, resetRateLimit } from "./rateLimit";
import { isTrustedOrigin } from "./securityHeaders";
import { createActiveSession, revokeOtherUserSessions } from "./session-repository";

async function issueActiveSessionCookie(req: Request, res: Response, userId: number): Promise<void> {
  const { token, jti, expiresAt } = await signSession(userId);
  await createActiveSession(userId, jti, expiresAt);
  await revokeOtherUserSessions(userId, jti);
  res.cookie(COOKIE_NAME, token, { ...getSessionCookieOptions(req), maxAge: SESSION_TTL_MS });
}

function respondAuthFailure(res: Response, error: unknown, status: number, fallback: string): void {
  if (error instanceof RateLimitError) {
    res.status(429).json({ error: error.message });
    return;
  }
  const message = error instanceof Error ? error.message : fallback;
  res.status(status).json({ error: message });
}

function ensureTrustedAuthOrigin(req: Request, res: Response): boolean {
  if (isTrustedOrigin(req)) return true;
  res.status(403).json({ error: "Origem não autorizada." });
  return false;
}

async function authenticateLoginRequest(req: Request, res: Response): Promise<void> {
  if (!ensureTrustedAuthOrigin(req, res)) return;
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "E-mail e senha são obrigatórios." });
    return;
  }
  const email = normalizeEmail(parsed.data.email);
  const clientIp = req.ip ?? "unknown";
  const credentialKey = `login:cred:${clientIp}:${email}`;
  const emailKey = `login:email:${email}`;
  const ipKey = `login:ip:${clientIp}`;
  try {
    checkRateLimit(credentialKey, 10);
    checkRateLimit(emailKey, 15, 15 * 60_000);
    checkRateLimit(ipKey, 30);
    const user = await loginWithPassword(email, parsed.data.password);
    await issueActiveSessionCookie(req, res, user.id);
    resetRateLimit(credentialKey);
    resetRateLimit(emailKey);
    resetRateLimit(ipKey);
    res.json({ success: true });
  } catch (error) {
    respondAuthFailure(res, error, 401, "Falha no login.");
  }
}

async function registerAccountRequest(req: Request, res: Response): Promise<void> {
  if (!ensureTrustedAuthOrigin(req, res)) return;
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Nome, e-mail e senha são obrigatórios." });
    return;
  }
  try {
    checkRateLimit(`register:ip:${req.ip ?? "unknown"}`, 10);
    const user = await registerUser(parsed.data);
    await issueActiveSessionCookie(req, res, user.id);
    res.json({ success: true });
  } catch (error) {
    if (error instanceof RateLimitError) {
      res.status(429).json({ error: error.message });
      return;
    }
    res.status(400).json({ error: "Não foi possível concluir o cadastro." });
  }
}

export function registerAuthRoutes(app: Express): void {
  app.post("/api/auth/login", authenticateLoginRequest);
  app.post("/auth/login", authenticateLoginRequest);
  app.post("/api/auth/register", registerAccountRequest);
  app.post("/auth/register", registerAccountRequest);
}
