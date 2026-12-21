import { drizzle } from "drizzle-orm/node-postgres";
import { sql } from "drizzle-orm";
import { Pool } from "pg";
import { randomUUID } from "node:crypto";
import * as path from "node:path";
import { ENV } from "./_core/env";
import { logError } from "./lib/logger";

export function getStoragePath(relKey: string) {
  const root = ENV.storageRoot || path.resolve(process.cwd(), "storage");
  return path.resolve(root, relKey);
}

let cachedDb: ReturnType<typeof drizzle> | null = null;
let fileBlobsTableEnsured = false;

export async function ensureFileBlobsTable(db: ReturnType<typeof drizzle>) {
  if (fileBlobsTableEnsured) return;
  try {
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS "fileBlobs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "key" varchar(600) NOT NULL UNIQUE,
        "fileName" varchar(300) NOT NULL,
        "mimeType" varchar(150) NOT NULL,
        "sizeBytes" integer NOT NULL,
        "sha256" varchar(64) NOT NULL,
        "content" text NOT NULL,
        "createdAt" timestamp DEFAULT now() NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "fileBlobs_key_key" ON "fileBlobs" USING btree ("key");
    `);
    fileBlobsTableEnsured = true;
  } catch (error) {
    console.warn("[storage] ensureFileBlobsTable error:", error);
  }
}

export function getStorageDb() {
  if (!cachedDb) {
    try {
      const pool = new Pool({ connectionString: process.env.DATABASE_URL! });
      cachedDb = drizzle(pool);
    } catch {
      logError("database.connection_failed");
      cachedDb = null;
    }
  }
  return cachedDb;
}

export function assertSafeRelativeKey(relKey: string): string {
  const segments = relKey.split(/[/\\]/);
  if (segments.some(seg => seg === ".." || seg === ".")) {
    throw new Error("Caminho de storage inválido.");
  }
  const normalized = segments.filter(seg => seg.length > 0).join("/");
  if (!normalized) throw new Error("Caminho de storage inválido.");
  return normalized;
}

export function appendHashSuffix(relKey: string): string {
  const hash = randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}

export function toStorageUrl(key: string): string {
  return `/api/local-storage/${key.split(path.sep).join("/")}`;
}
