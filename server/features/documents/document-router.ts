import { z } from "zod";
import { protectedProcedure, router } from "../../_core/trpc";
import { assertFamilyAccess } from "../access/family-access";
import { requirePermission } from "../access/authorization";
import { Permission } from "../../../shared/domain/permissions";
import { recordAudit } from "../audit/audit-repository";
import {
  findOrCreateDocumentRecord, getDocumentRecord, listDocumentRecords, listVersions,
} from "./document-repository";
import { createDocumentSchema } from "./document-types";
import { reconcileFamilyDocumentRequirements } from "./document-requirements";
import { documentWriteProcedures } from "./document-write-procedures";

export const documentRouter = router({
  list: protectedProcedure
    .input(z.object({ familyId: z.string() }))
    .query(async ({ ctx, input }) => {
      await assertFamilyAccess(ctx, input.familyId);
      return listDocumentRecords(input.familyId);
    }),
  versions: protectedProcedure
    .input(z.object({ documentId: z.string() }))
    .query(async ({ ctx, input }) => {
      const document = await getDocumentRecord(input.documentId);
      if (!document) return [];
      await assertFamilyAccess(ctx, document.familyId);
      return listVersions(input.documentId);
    }),
  create: protectedProcedure
    .input(createDocumentSchema)
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.DOCUMENT_CREATE);
      await assertFamilyAccess(ctx, input.familyId);
      const documentId = await findOrCreateDocumentRecord(input);
      await recordAudit({
        action: "DOCUMENTO_CRIADO", entityType: "DOCUMENTO",
        entityId: documentId, actorUserId: user.id, familyId: input.familyId,
      });
      return { documentId };
    }),
  generateRequirements: protectedProcedure
    .input(z.object({ familyId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.DOCUMENT_GENERATE_REQUIREMENTS);
      await assertFamilyAccess(ctx, input.familyId);
      const { created, removed } = await reconcileFamilyDocumentRequirements(input.familyId);
      await recordAudit({
        action: "REQUISITOS_DOCUMENTAIS_GERADOS", entityType: "FAMILIA",
        entityId: input.familyId, actorUserId: user.id, familyId: input.familyId,
        metadata: { created, removed },
      });
      return { created, removed };
    }),
  ...documentWriteProcedures,
});
