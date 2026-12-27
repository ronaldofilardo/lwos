import type { Express, NextFunction, Request, Response } from "express";
import { ENV } from "./env";

function buildCspDirectives(): string {
  const scriptSrc = ENV.isProduction
    ? "script-src 'self'"
    : "script-src 'self' 'unsafe-inline'";
  return [
    "default-src 'self'", "base-uri 'self'", "object-src 'none'",
    "frame-ancestors 'none'", "form-action 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    "connect-src 'self' https://viacep.com.br https://brasilapi.com.br",
  ].join("; ");
}

export function getAllowedOrigins(): Set<string> {
  const raw = process.env.ALLOWED_ORIGINS ?? "";
  return new Set(raw.split(",").map(origin => origin.trim().replace(/\/+$/, "")).filter(Boolean));
}

function getRequestHost(req: Request): string | undefined {
  const host = req.headers["x-forwarded-host"] ?? req.headers.host;
  return Array.isArray(host) ? host[0] : host;
}

export function isTrustedOrigin(req: Request): boolean {
  const raw = req.headers.origin ?? req.headers.referer;
  if (!raw) return true;
  const host = getRequestHost(req);
  try {
    const parsed = new URL(raw);
    if (host && parsed.host === host) return true;
    return getAllowedOrigins().has(parsed.origin.replace(/\/+$/, ""));
  } catch {
    return false;
  }
}

export function isHttpsRequest(req: Request): boolean {
  if (req.protocol === "https") return true;
  const forwarded = req.headers["x-forwarded-proto"];
  if (!forwarded) return false;
  const list = Array.isArray(forwarded) ? forwarded : forwarded.split(",");
  return list.some(proto => proto.trim().toLowerCase() === "https");
}

function applySecurityHeaders(req: Request, res: Response, next: NextFunction): void {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Content-Security-Policy", buildCspDirectives());
  if (ENV.isProduction && isHttpsRequest(req)) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
}

function enforceHttpsInProduction(req: Request, res: Response, next: NextFunction): void {
  const host = getRequestHost(req);
  if (!ENV.isProduction || isHttpsRequest(req) || !host || host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
    next();
    return;
  }
  res.redirect(308, `https://${host}${req.originalUrl}`);
}

function restrictCors(req: Request, res: Response, next: NextFunction): void {
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }
  if (!isTrustedOrigin(req)) {
    res.status(403).json({ error: "Origem não autorizada." });
    return;
  }
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  next();
}

export function registerSecurityMiddleware(app: Express): void {
  app.disable("x-powered-by");
  app.use(enforceHttpsInProduction);
  app.use(applySecurityHeaders);
  app.use(restrictCors);
}
