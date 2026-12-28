import { desc, eq, sql } from "drizzle-orm";
import type { z } from "zod";
import { leads } from "../../../drizzle/schema";
import { assertStorageSize } from "../../../shared/validation/storage-limits";
import { storageGetSignedUrl, storagePut } from "../../storage";
import { requireDatabase } from "../_shared/database";
import { createId } from "../_shared/ids";
import { matchesMimeMagicBytes } from "../documents/document-mime";
import { ALLOWED_LEAD_MIME_TYPES, leadCreateSchema } from "./lead-types";

export { acceptLeadRecord, rejectLeadRecord } from "./lead-review-repository";

const LEAD_LIST_LIMIT = 200;

type LeadDatabase = Awaited<ReturnType<typeof requireDatabase>>;
let leadsTableEnsured = false;

async function ensureLeadsTable(db: LeadDatabase) {
  if (leadsTableEnsured) return;
  try {
    await db.execute(sql`
      DO $$ BEGIN
        CREATE TYPE "leadStatus" AS ENUM('PENDENTE', 'ACEITO', 'RECUSADO');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
      CREATE TABLE IF NOT EXISTS "leads" (
        "id" varchar(36) PRIMARY KEY NOT NULL, "fullName" varchar(160) NOT NULL,
        "taxId" varchar(20) NOT NULL, "email" varchar(320) NOT NULL, "birthDate" date NOT NULL,
        "fileName" varchar(255) NOT NULL, "mimeType" varchar(100) NOT NULL,
        "storageKey" varchar(500) NOT NULL, "status" "leadStatus" DEFAULT 'PENDENTE' NOT NULL,
        "reviewedBy" integer, "reviewNote" text, "familyId" varchar(36),
        "createdAt" timestamp DEFAULT now() NOT NULL, "updatedAt" timestamp DEFAULT now() NOT NULL
      );
    `);
    leadsTableEnsured = true;
  } catch (error) {
    console.warn("[leads] ensureLeadsTable error:", error);
  }
}

export async function createLeadRecord(input: z.infer<typeof leadCreateSchema>) {
  if (!ALLOWED_LEAD_MIME_TYPES.has(input.mimeType)) {
    throw new Error("Tipo de arquivo não permitido. Envie uma imagem (JPEG/PNG/WEBP) ou PDF.");
  }
  const bytes = Buffer.from(input.base64Data, "base64");
  assertStorageSize(bytes);
  if (!matchesMimeMagicBytes(bytes, input.mimeType)) {
    throw new Error("O conteúdo do arquivo não corresponde ao tipo informado.");
  }
  const db = await requireDatabase();
  await ensureLeadsTable(db);
  const id = createId();
  const stored = await storagePut(`leads/${id}/${input.fileName}`, bytes, input.mimeType);
  await db.insert(leads).values({
    id, fullName: input.fullName, taxId: input.taxId, email: input.email.toLowerCase().trim(),
    birthDate: input.birthDate, fileName: input.fileName, mimeType: input.mimeType,
    storageKey: stored.key.split("\\").join("/"), status: "PENDENTE",
  });
  return { id };
}

export async function listLeadRecords() {
  const db = await requireDatabase();
  const rows = await db.select().from(leads).orderBy(desc(leads.createdAt)).limit(LEAD_LIST_LIMIT);
  return Promise.all(rows.map(async lead => ({ ...lead, fileUrl: await storageGetSignedUrl(lead.storageKey) })));
}

export async function getLeadRecord(leadId: string) {
  const db = await requireDatabase();
  const [lead] = await db.select().from(leads).where(eq(leads.id, leadId)).limit(1);
  return lead ?? null;
}

export async function getLeadRecordByStorageKey(storageKey: string) {
  const db = await requireDatabase();
  const [lead] = await db.select().from(leads).where(eq(leads.storageKey, storageKey)).limit(1);
  return lead ?? null;
}
