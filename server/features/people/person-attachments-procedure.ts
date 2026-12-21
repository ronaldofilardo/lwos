import { Permission } from "../../../shared/domain/permissions";
import { protectedProcedure } from "../../_core/trpc";
import { notFound } from "../_shared/errors";
import { requirePermission } from "../access/authorization";
import { assertFamilyAccess } from "../access/family-access";
import { recordAudit } from "../audit/audit-repository";
import { findOrCreateDocumentRecord } from "../documents/document-repository";
import { storeDocumentVersion } from "../documents/document-upload";
import { getPersonRecord } from "./person-repository";
import { attachDocumentsSchema } from "./person-types";

export const personAttachmentsProcedure = {
  attachDocuments: protectedProcedure
    .input(attachDocumentsSchema)
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.PEOPLE_ATTACH_DOCUMENTS);
      await assertFamilyAccess(ctx, input.familyId);
      const person = await getPersonRecord(input.personId);
      if (!person || person.familyId !== input.familyId) {
        throw notFound("Pessoa não encontrada nesta família.");
      }

      const stored: { documentId: string; versionNumber: number; category: string }[] = [];
      for (const attachment of input.attachments) {
        const documentId = await findOrCreateDocumentRecord({
          familyId: input.familyId,
          entityType: "PESSOA",
          entityId: input.personId,
          category: attachment.category,
        });
        const result = await storeDocumentVersion({
          documentId,
          fileName: attachment.fileName,
          mimeType: attachment.mimeType,
          base64Data: attachment.base64Data,
          userId: user.id,
        });
        stored.push({
          documentId,
          versionNumber: result.versionNumber,
          category: attachment.category,
        });
      }

      await recordAudit({
        action: "ANEXOS_PESSOA_ENVIADOS",
        entityType: "PESSOA",
        entityId: input.personId,
        actorUserId: user.id,
        familyId: input.familyId,
        metadata: {
          count: stored.length,
          categories: stored.map(entry => entry.category).join(", "),
        },
      });
      return { stored };
    }),
};
