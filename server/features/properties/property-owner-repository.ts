import { eq } from "drizzle-orm";
import type { z } from "zod";
import { propertyOwners } from "../../../drizzle/schema";
import { withAdvisoryLock } from "../../_shared/advisory-lock";
import { requireDatabase } from "../_shared/database";
import { badRequest, conflict, notFound } from "../_shared/errors";
import { createId } from "../_shared/ids";
import type {
  propertyOwnerDeleteSchema,
  propertyOwnerInputSchema,
  propertyOwnerUpdateSchema,
} from "./property-types";

const PCT_EPSILON = 0.001;

function totalOwnership(rows: { ownershipPercentage: string | null }[]) {
  return rows.reduce((sum, row) => sum + Number(row.ownershipPercentage ?? 0), 0);
}

export async function addPropertyOwnerRecord(
  input: z.infer<typeof propertyOwnerInputSchema>
) {
  const id = createId();
  await withAdvisoryLock(
    requireDatabase(),
    "PROPERTY_OWNER_PERCENT",
    input.propertyId,
    async tx => {
      const existing = await tx
        .select()
        .from(propertyOwners)
        .where(eq(propertyOwners.propertyId, input.propertyId));
      const duplicate =
        (input.personId && existing.some(row => row.personId === input.personId)) ||
        (input.companyId && existing.some(row => row.companyId === input.companyId));
      if (duplicate) {
        throw conflict("Este membro já está vinculado a este imóvel.");
      }
      const currentTotal = totalOwnership(existing);
      if (currentTotal + input.ownershipPercentage > 100 + PCT_EPSILON) {
        throw conflict(
          `A soma das titularidades não pode passar de 100% (atual ${currentTotal}%).`
        );
      }
      await tx.insert(propertyOwners).values({
        ...input,
        id,
        personId: input.personId ?? null,
        companyId: input.companyId ?? null,
        ownershipPercentage: input.ownershipPercentage.toFixed(2),
      });
    }
  );
  return id;
}

export async function updatePropertyOwnerRecord(
  input: z.infer<typeof propertyOwnerUpdateSchema>
) {
  await withAdvisoryLock(
    requireDatabase(),
    "PROPERTY_OWNER_PERCENT",
    input.propertyId,
    async tx => {
      const [owner] = await tx
        .select()
        .from(propertyOwners)
        .where(eq(propertyOwners.id, input.ownerId))
        .limit(1);
      if (!owner || owner.propertyId !== input.propertyId) {
        throw notFound("Titularidade não encontrada.");
      }
      const others = await tx
        .select()
        .from(propertyOwners)
        .where(eq(propertyOwners.propertyId, input.propertyId));
      const remaining = others.filter(row => row.id !== input.ownerId);

      const personId = input.personId ?? owner.personId;
      const companyId = input.companyId ?? owner.companyId;
      if (Boolean(personId) === Boolean(companyId)) {
        throw badRequest("A titularidade exige exatamente um dono: pessoa ou sociedade.");
      }
      const duplicate =
        (personId && remaining.some(row => row.personId === personId)) ||
        (companyId && remaining.some(row => row.companyId === companyId));
      if (duplicate) {
        throw conflict("Este membro já está vinculado a este imóvel.");
      }
      const percentage = input.ownershipPercentage ?? Number(owner.ownershipPercentage);
      const remainingTotal = totalOwnership(remaining);
      if (remainingTotal + percentage > 100 + PCT_EPSILON) {
        throw conflict(
          `A soma das titularidades não pode passar de 100% (atual ${remainingTotal}%).`
        );
      }

      await tx
        .update(propertyOwners)
        .set({
          personId: personId ?? null,
          companyId: companyId ?? null,
          ownershipPercentage: percentage.toFixed(2),
          rightType: input.rightType ?? owner.rightType,
        })
        .where(eq(propertyOwners.id, input.ownerId));
    }
  );
}

export async function removePropertyOwnerRecord(
  input: z.infer<typeof propertyOwnerDeleteSchema>
) {
  const db = await requireDatabase();
  const [removed] = await db
    .delete(propertyOwners)
    .where(eq(propertyOwners.id, input.ownerId))
    .returning({ id: propertyOwners.id, propertyId: propertyOwners.propertyId });
  if (!removed || removed.propertyId !== input.propertyId) {
    throw notFound("Titularidade não encontrada.");
  }
  return removed.id;
}

export async function listPropertyOwners(propertyId: string) {
  const db = await requireDatabase();
  return db
    .select()
    .from(propertyOwners)
    .where(eq(propertyOwners.propertyId, propertyId));
}
