import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.string().optional(),
  JWT_SECRET: z.string().optional(),
  DATABASE_URL: z.string().optional(),
  STORAGE_ROOT: z.string().optional(),
  FORGE_API_URL: z.string().optional(),
  FORGE_API_KEY: z.string().optional(),
});

const parsed = envSchema.safeParse(process.env);
const raw = parsed.success ? parsed.data : process.env;
const isProduction = raw.NODE_ENV === "production";

export function assertProductionEnv(): void {
  if (!isProduction) return;
  if (!raw.JWT_SECRET || raw.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET inválido em produção (mínimo 32 caracteres).");
  }
  if (!raw.DATABASE_URL) {
    throw new Error("DATABASE_URL não configurada em produção.");
  }
}

export const ENV = {
  cookieSecret: raw.JWT_SECRET ?? "",
  databaseUrl: raw.DATABASE_URL ?? "",
  isProduction,
  storageRoot: raw.STORAGE_ROOT ?? "",
  forgeApiUrl: raw.FORGE_API_URL ?? "",
  forgeApiKey: raw.FORGE_API_KEY ?? "",
};
