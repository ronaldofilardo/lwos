import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerAuthRoutes } from "./auth";
import { createContext } from "./context";
import { assertProductionEnv } from "./env";
import { registerSecurityMiddleware } from "./securityHeaders";
import { registerStorageProxy } from "./storageProxy";
import { serverTimingMiddleware } from "./timing";
import { appRouter } from "../routers";
import { logError, logInfo } from "../lib/logger";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) return port;
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  assertProductionEnv();
  const app = express();
  app.set("trust proxy", 1);
  registerSecurityMiddleware(app);
  const server = createServer(app);

  app.use(["/api/auth", "/auth"], express.json({ limit: "64kb" }));
  app.use("/api/trpc", express.json({ limit: "8mb" }));
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ limit: "1mb", extended: true }));

  registerStorageProxy(app);
  registerAuthRoutes(app);
  app.use("/api/trpc", serverTimingMiddleware("trpc"), createExpressMiddleware({ router: appRouter, createContext }));

  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);
  if (port !== preferredPort) {
    logInfo("server.port_fallback", { preferredPort, port });
  }
  server.listen(port, () => {
    logInfo("server.started", { url: `http://localhost:${port}/` });
  });
}

startServer().catch(error => logError("server.start_failed", { reason: String(error) }));
