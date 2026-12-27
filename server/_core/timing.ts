import type { NextFunction, Request, Response } from "express";

/**
 * Mede a duração total da requisição (compatível com httpBatchLink do tRPC)
 * e anexa o header Server-Timing uma única vez antes do envio da resposta.
 */
export function serverTimingMiddleware(
  metricName = "trpc"
): (_req: Request, res: Response, next: NextFunction) => void {
  return (_req, res, next) => {
    const startNs = process.hrtime.bigint();
    const originalWriteHead = res.writeHead.bind(res);
    let applied = false;

    res.writeHead = function patchedWriteHead(...args: Parameters<Response["writeHead"]>) {
      if (!applied && !res.headersSent) {
        applied = true;
        const durationMs = Number(process.hrtime.bigint() - startNs) / 1_000_000;
        const existing = res.getHeader("Server-Timing");
        const entry = `${metricName};dur=${durationMs.toFixed(1)}`;
        res.setHeader("Server-Timing", existing ? `${existing}, ${entry}` : entry);
      }
      return originalWriteHead(...args);
    } as Response["writeHead"];

    next();
  };
}
