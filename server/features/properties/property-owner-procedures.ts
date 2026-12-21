import { z } from "zod";
import { Permission } from "../../../shared/domain/permissions";
import { protectedProcedure } from "../../_core/trpc";
import { notFound } from "../_shared/errors";
import { requirePermission } from "../access/authorization";
import { assertFamilyAccess } from "../access/family-access";
import { recordAudit } from "../audit/audit-repository";
import {
  addPropertyOwnerRecord,
  getPropertyRecord,
  listPropertyOwners,
  removePropertyOwnerRecord,
  updatePropertyOwnerRecord,
} from "./property-repository";
import {
  propertyOwnerDeleteSchema,
  propertyOwnerInputSchema,
  propertyOwnerUpdateSchema,
} from "./property-types";

export const propertyOwnerProcedures = {
  owners: protectedProcedure
    .input(z.object({ propertyId: z.string() }))
    .query(async ({ ctx, input }) => {
      const property = await getPropertyRecord(input.propertyId);
      if (!property) return [];
      await assertFamilyAccess(ctx, property.familyId);
      return listPropertyOwners(input.propertyId);
    }),
  addOwner: protectedProcedure
    .input(propertyOwnerInputSchema)
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.PROPERTY_ADD_OWNER);
      const property = await getPropertyRecord(input.propertyId);
      if (!property) throw notFound("Imóvel não encontrado.");
      await assertFamilyAccess(ctx, property.familyId);
      const ownerId = await addPropertyOwnerRecord(input);
      await recordAudit({
        action: "TITULARIDADE_REGISTRADA",
        entityType: "IMOVEL",
        entityId: input.propertyId,
        actorUserId: user.id,
        familyId: property.familyId,
        metadata: {
          ownerId,
          personId: input.personId ?? "",
          companyId: input.companyId ?? "",
          ownershipPercentage: input.ownershipPercentage,
        },
      });
      return { ownerId };
    }),
  updateOwner: protectedProcedure
    .input(propertyOwnerUpdateSchema)
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.PROPERTY_UPDATE_OWNER);
      const property = await getPropertyRecord(input.propertyId);
      if (!property) throw notFound("Imóvel não encontrado.");
      await assertFamilyAccess(ctx, property.familyId);
      await updatePropertyOwnerRecord(input);
      await recordAudit({
        action: "TITULARIDADE_ATUALIZADA",
        entityType: "IMOVEL",
        entityId: input.propertyId,
        actorUserId: user.id,
        familyId: property.familyId,
        metadata: { ownerId: input.ownerId },
      });
      return { success: true };
    }),
  removeOwner: protectedProcedure
    .input(propertyOwnerDeleteSchema)
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.PROPERTY_REMOVE_OWNER);
      const property = await getPropertyRecord(input.propertyId);
      if (!property) throw notFound("Imóvel não encontrado.");
      await assertFamilyAccess(ctx, property.familyId);
      await removePropertyOwnerRecord(input);
      await recordAudit({
        action: "TITULARIDADE_REMOVIDA",
        entityType: "IMOVEL",
        entityId: input.propertyId,
        actorUserId: user.id,
        familyId: property.familyId,
        metadata: { ownerId: input.ownerId },
      });
      return { success: true };
    }),
};
