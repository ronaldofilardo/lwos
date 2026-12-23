import type { CookieOptions, Request } from "express";
import { ENV } from "./env";
import { isHttpsRequest } from "./securityHeaders";

export function getSessionCookieOptions(
  req: Request
): Pick<CookieOptions, "domain" | "httpOnly" | "path" | "sameSite" | "secure"> {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: ENV.isProduction || isHttpsRequest(req),
  };
}
