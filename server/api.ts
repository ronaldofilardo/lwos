import "dotenv/config";
import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerAuthRoutes } from "./_core/auth";
import { assertProductionEnv } from "./_core/env";
import { registerSecurityMiddleware } from "./_core/securityHeaders";
import { registerStorageProxy } from "./_core/storageProxy";
import { serverTimingMiddleware } from "./_core/timing";
import { appRouter } from "./routers";
import { createContext } from "./_core/context";

assertProductionEnv();

const app = express();
app.set("trust proxy", 1);
registerSecurityMiddleware(app);

app.use(["/api/auth", "/auth"], express.json({ limit: "64kb" }));
app.use(["/api/trpc", "/trpc"], express.json({ limit: "8mb" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ limit: "1mb", extended: true }));

app.get(["/health", "/api/health"], (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

registerStorageProxy(app);
registerAuthRoutes(app);

const trpcMiddleware = createExpressMiddleware({
  router: appRouter,
  createContext,
});

app.use("/trpc", serverTimingMiddleware("trpc"), trpcMiddleware);
app.use("/api/trpc", serverTimingMiddleware("trpc"), trpcMiddleware);

export default app;
