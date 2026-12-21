import { z } from "zod";
import { Permission } from "../../../shared/domain/permissions";
import { protectedProcedure, router } from "../../_core/trpc";
import { notFound } from "../_shared/errors";
import { requirePermission } from "../access/authorization";
import { assertFamilyAccess } from "../access/family-access";
import { recordAudit } from "../audit/audit-repository";
import { computePropertyCategories, reconcileEntityDocuments } from "../documents/document-requirements";
import { removePropertyRecord } from "./property-delete-repository";
import { propertyOwnerProcedures } from "./property-owner-procedures";
import {
  createPropertyRecord, getPropertyRecord, listPropertyRecords, updatePropertyRecord,
} from "./property-repository";
import { propertyInputSchema, propertyUpdateSchema, removePropertySchema } from "./property-types";

export const propertyRouter = router({
  list: protectedProcedure.input(z.object({ familyId: z.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return listPropertyRecords(input.familyId);
  }),
  create: protectedProcedure.input(propertyInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPERTY_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    const propertyId = await createPropertyRecord(input);
    const { created, removed } = await reconcileEntityDocuments({
      familyId: input.familyId, entityType: "IMOVEL", entityId: propertyId, categories: computePropertyCategories(input),
    });
    await recordAudit({
      action: "IMOVEL_CRIADO", entityType: "IMOVEL", entityId: propertyId,
      actorUserId: user.id, familyId: input.familyId, metadata: { requirements: created, requirementsRemoved: removed },
    });
    return { propertyId };
  }),
  update: protectedProcedure.input(propertyUpdateSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPERTY_UPDATE);
    const property = await getPropertyRecord(input.propertyId);
    if (!property) throw notFound("Imóvel não encontrado.");
    await assertFamilyAccess(ctx, property.familyId);
    const result = await updatePropertyRecord(input);
    const updated = await getPropertyRecord(input.propertyId);
    const reconciled = updated
      ? await reconcileEntityDocuments({
          familyId: property.familyId, entityType: "IMOVEL", entityId: input.propertyId, categories: computePropertyCategories(updated),
        })
      : { created: 0, removed: 0 };
    await recordAudit({
      action: "IMOVEL_ATUALIZADO", entityType: "IMOVEL", entityId: input.propertyId,
      actorUserId: user.id, familyId: property.familyId,
      metadata: { requirementsCreated: reconciled.created, requirementsRemoved: reconciled.removed },
    });
    return result;
  }),
  remove: protectedProcedure.input(removePropertySchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPERTY_REMOVE);
    await assertFamilyAccess(ctx, input.familyId);
    const result = await removePropertyRecord(input.familyId, input.propertyId);
    await recordAudit({
      action: "IMOVEL_EXCLUIDO", entityType: "IMOVEL", entityId: input.propertyId,
      actorUserId: user.id, familyId: input.familyId, metadata: { archivedDocuments: result.archivedDocuments },
    });
    return result;
  }),
  ...propertyOwnerProcedures,
});
