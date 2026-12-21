import { and, desc, eq } from "drizzle-orm";
import type { z } from "zod";
import { documents, properties, propertyOwners } from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";
import { conflict, notFound } from "../_shared/errors";
import { createId } from "../_shared/ids";
import type { propertyInputSchema, propertyUpdateSchema } from "./property-types";

export {
  addPropertyOwnerRecord, listPropertyOwners, removePropertyOwnerRecord, updatePropertyOwnerRecord,
} from "./property-owner-repository";

type PropertyWriteInput = z.infer<typeof propertyInputSchema> | z.infer<typeof propertyUpdateSchema>;
const formatMoney = (value: number | undefined): string | null => value === undefined ? null : value.toFixed(2);
const cleanText = (value: string | undefined): string | null => value || null;

function buildPropertyIdentity(input: PropertyWriteInput) {
  return {
    description: input.description,
    kind: input.kind ?? null,
    uf: input.uf ?? null,
    cep: input.cep ? input.cep.replace(/\D/g, "").slice(0, 8) || null : null,
    hasRegistration: input.hasRegistration,
    registrationNumber: input.hasRegistration ? cleanText(input.registrationNumber) : null,
    alternativeDocType: input.hasRegistration ? null : cleanText(input.alternativeDocType),
    noRegistrationReason: input.hasRegistration ? null : cleanText(input.noRegistrationReason),
    registryOfficeNumber: input.registryOfficeNumber ?? null,
    registryUf: input.registryUf ?? null,
    registryCity: cleanText(input.registryCity),
    propertyCity: input.propertyCity,
    inscricaoImobiliaria: cleanText(input.inscricaoImobiliaria),
    ccir: cleanText(input.ccir),
    nirf: cleanText(input.nirf),
  };
}

function buildPropertyFinancials(input: PropertyWriteInput) {
  return {
    notes: cleanText(input.notes),
    acquisitionDate: cleanText(input.acquisitionDate),
    irpfBalanceValue: formatMoney(input.declaredValue),
    marketValue: formatMoney(input.marketValue),
    venalValue: formatMoney(input.venalValue),
    irGcapValue: formatMoney(input.irGcapValue),
    emolumentsValue: formatMoney(input.emolumentsValue),
    itbiRate: formatMoney(input.itbiRate),
    hasLaudemio: input.hasLaudemio,
    laudemioRate: input.hasLaudemio ? formatMoney(input.laudemioRate) : null,
    utility: input.utility,
    rentValue: input.utility === "LOCACAO_ARRENDAMENTO" ? formatMoney(input.rentValue) : null,
    encumbranceType: input.encumbranceType,
    encumbranceNote: cleanText(input.encumbranceNote),
  };
}

export async function createPropertyRecord(input: z.infer<typeof propertyInputSchema>) {
  const db = await requireDatabase();
  const [existing] = await db
    .select()
    .from(properties)
    .where(and(eq(properties.familyId, input.familyId), eq(properties.description, input.description), eq(properties.propertyCity, input.propertyCity)))
    .limit(1);
  if (existing) return existing.id;

  const id = createId();
  await db.insert(properties).values({
    ...buildPropertyIdentity(input),
    ...buildPropertyFinancials(input),
    id,
    familyId: input.familyId,
  });
  return id;
}

export async function updatePropertyRecord(input: z.infer<typeof propertyUpdateSchema>) {
  const db = await requireDatabase();
  const [current] = await db.select().from(properties).where(eq(properties.id, input.propertyId)).limit(1);
  if (!current) throw notFound("Imóvel não encontrado.");

  await db
    .update(properties)
    .set({ ...buildPropertyIdentity(input), ...buildPropertyFinancials(input), updatedAt: new Date() })
    .where(eq(properties.id, input.propertyId));
  return { propertyId: input.propertyId };
}

export async function removePropertyRecord(
  familyId: string,
  propertyId: string
): Promise<{ archivedDocuments: number }> {
  const db = await requireDatabase();
  const [property] = await db
    .select()
    .from(properties)
    .where(and(eq(properties.id, propertyId), eq(properties.familyId, familyId)))
    .limit(1);
  if (!property) throw notFound("Imóvel não encontrado nesta família.");

  const [owner] = await db.select({ id: propertyOwners.id }).from(propertyOwners).where(eq(propertyOwners.propertyId, propertyId)).limit(1);
  if (owner) throw conflict("Não é possível excluir: remova as titularidades do imóvel antes.");

  const docs = await db.select({ id: documents.id }).from(documents).where(and(eq(documents.familyId, familyId), eq(documents.entityId, propertyId)));
  if (docs.length) {
    await db.update(documents).set({ status: "DISPENSADO" }).where(and(eq(documents.familyId, familyId), eq(documents.entityId, propertyId)));
  }
  await db.delete(properties).where(eq(properties.id, propertyId));
  return { archivedDocuments: docs.length };
}

export async function listPropertyRecords(familyId: string) {
  const db = await requireDatabase();
  return db.select().from(properties).where(eq(properties.familyId, familyId)).orderBy(desc(properties.updatedAt));
}

export async function getPropertyRecord(propertyId: string) {
  const db = await requireDatabase();
  const [result] = await db.select().from(properties).where(eq(properties.id, propertyId)).limit(1);
  return result ?? null;
}
