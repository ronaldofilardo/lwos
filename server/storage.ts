import { eq, sql } from "drizzle-orm";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileBlobs } from "../drizzle/schema";
import { assertStorageSize } from "../shared/validation/storage-limits";
import {
  appendHashSuffix, assertSafeRelativeKey, ensureFileBlobsTable,
  getStorageDb, getStoragePath, toStorageUrl,
} from "./storage-backend";

export async function storagePut(
  relKey: string,
  payload: Buffer | Uint8Array | string,
  contentType = "application/octet-stream"
): Promise<{ key: string; url: string }> {
  const key = appendHashSuffix(assertSafeRelativeKey(relKey));
  const buffer = typeof payload === "string" ? Buffer.from(payload, "utf-8") : Buffer.from(payload);
  assertStorageSize(buffer);
  const sha256 = createHash("sha256").update(buffer).digest("hex");

  if (process.env.NODE_ENV !== "production") {
    const fullPath = getStoragePath(key);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, buffer);
    return { key, url: toStorageUrl(key) };
  }

  const db = await getStorageDb();
  if (!db) throw new Error("Banco de dados indisponível para armazenamento.");
  await ensureFileBlobsTable(db);
  const fileName = relKey.split("/").pop() ?? "arquivo";
  const content = buffer.toString("base64");
  await db.insert(fileBlobs).values({ key, fileName, mimeType: contentType, sizeBytes: buffer.length, sha256, content })
    .onConflictDoUpdate({ target: fileBlobs.key, set: { fileName, mimeType: contentType, sizeBytes: buffer.length, sha256, content } });
  return { key, url: toStorageUrl(key) };
}

export async function storageGet(relKey: string): Promise<{ key: string; url: string }> {
  const key = assertSafeRelativeKey(relKey);
  return { key, url: toStorageUrl(key) };
}

export async function storageGetSignedUrl(relKey: string): Promise<string> {
  return toStorageUrl(assertSafeRelativeKey(relKey));
}

export async function readStoredFile(relKey: string): Promise<Buffer> {
  const key = assertSafeRelativeKey(relKey);
  if (process.env.NODE_ENV !== "production") {
    const fullPath = getStoragePath(key);
    if (!fs.existsSync(fullPath)) throw new Error("Arquivo não encontrado no storage local.");
    return fs.readFileSync(fullPath);
  }
  const db = await getStorageDb();
  if (!db) throw new Error("Banco de dados indisponível.");
  const [row] = await db.select({ content: fileBlobs.content }).from(fileBlobs).where(eq(fileBlobs.key, key));
  if (!row || !row.content) throw new Error("Arquivo não encontrado no storage.");
  return Buffer.from(row.content, "base64");
}

export async function storedFileExists(relKey: string): Promise<boolean> {
  const key = assertSafeRelativeKey(relKey);
  if (process.env.NODE_ENV !== "production") return fs.existsSync(getStoragePath(key));
  const db = await getStorageDb();
  if (!db) return false;
  const [count] = await db.select({ count: db.$count(fileBlobs) }).from(fileBlobs).where(eq(fileBlobs.key, key));
  return (count?.count ?? 0) > 0;
}

export function hashBuffer(buffer: Buffer): string {
  return createHash("sha256").update(buffer).digest("hex");
}

export async function moveFolder(oldRelKey: string, newRelKey: string): Promise<{ moved: boolean }> {
  const oldPrefix = `${assertSafeRelativeKey(oldRelKey)}/`;
  const newPrefix = `${assertSafeRelativeKey(newRelKey)}/`;
  if (process.env.NODE_ENV !== "production") {
    const oldPath = getStoragePath(assertSafeRelativeKey(oldRelKey));
    const newPath = getStoragePath(assertSafeRelativeKey(newRelKey));
    if (!fs.existsSync(oldPath)) return { moved: false };
    fs.mkdirSync(path.dirname(newPath), { recursive: true });
    fs.renameSync(oldPath, newPath);
    return { moved: true };
  }
  const db = await getStorageDb();
  if (!db) return { moved: false };
  const keys = await db.select({ key: fileBlobs.key }).from(fileBlobs).where(sql`${fileBlobs.key} LIKE ${oldPrefix}%`);
  if (keys.length === 0) return { moved: false };
  await db.transaction(async tx => {
    for (const { key } of keys) {
      await tx.update(fileBlobs).set({ key: `${newPrefix}${key.replace(oldPrefix, "")}` }).where(eq(fileBlobs.key, key));
    }
  });
  return { moved: true };
}
