import { protectedProcedure } from "../../_core/trpc";
import { assertFamilyAccess } from "../access/family-access";
import { badRequest, notFound } from "../_shared/errors";
import { hoje } from "../../../shared/validation/datas";
import { requiresReferenceDate } from "../../../shared/domain/balance-documents";
import { requirePermission } from "../access/authorization";
import { Permission } from "../../../shared/domain/permissions";
import { recordAudit } from "../audit/audit-repository";
import { getDocumentRecord, setDocumentReferenceDate } from "./document-repository";
import { dispenseDocumentRecord, reviewDocumentRecord } from "./document-review";
import { dispenseDocumentSchema, reviewDocumentSchema, uploadVersionSchema } from "./document-types";
import { storeDocumentVersion } from "./document-upload";

export const documentWriteProcedures = {
  uploadVersion: protectedProcedure.input(uploadVersionSchema).mutation(async ({ ctx, input }) => {
    const document = await getDocumentRecord(input.documentId);
    if (!document) throw notFound("Documento não encontrado.");
    const user = requirePermission(ctx, Permission.DOCUMENT_UPLOAD_VERSION);
    await assertFamilyAccess(ctx, document.familyId);

    const { referenceDate, ...file } = input;
    const isBalance = requiresReferenceDate(document);
    if (isBalance && !referenceDate) throw badRequest("Informe a data-base do balanço/balancete.");
    if (isBalance && referenceDate && referenceDate > hoje()) {
      throw badRequest("A data-base não pode ser uma data futura.");
    }

    const result = await storeDocumentVersion({ ...file, userId: user.id });
    if (isBalance && referenceDate) await setDocumentReferenceDate(input.documentId, referenceDate);
    await recordAudit({
      action: "VERSAO_DOCUMENTO_ENVIADA", entityType: "DOCUMENTO", entityId: input.documentId,
      actorUserId: user.id, familyId: document.familyId,
      metadata: isBalance && referenceDate
        ? { version: result.versionNumber, category: document.category, referenceDate }
        : { version: result.versionNumber },
    });
    return result;
  }),
  review: protectedProcedure.input(reviewDocumentSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.DOCUMENT_REVIEW);
    const document = await getDocumentRecord(input.documentId);
    if (!document) throw notFound("Documento não encontrado.");
    await reviewDocumentRecord(input);
    await recordAudit({
      action: `DOCUMENTO_${input.status}`, entityType: "DOCUMENTO",
      entityId: input.documentId, actorUserId: user.id, familyId: document.familyId,
    });
    return { success: true };
  }),
  dispense: protectedProcedure.input(dispenseDocumentSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.DOCUMENT_DISPENSE);
    const document = await getDocumentRecord(input.documentId);
    if (!document) throw notFound("Documento não encontrado.");
    await dispenseDocumentRecord({
      documentId: input.documentId, reason: input.reason,
      requestedBy: input.requestedBy || String(user.id), approvedBy: String(user.id),
    });
    await recordAudit({
      action: "DOCUMENTO_DISPENSADO", entityType: "DOCUMENTO",
      entityId: input.documentId, actorUserId: user.id, familyId: document.familyId,
      metadata: { reason: input.reason, requestedBy: input.requestedBy || "SOLICITANTE_NAO_INFORMADO" },
    });
    return { success: true };
  }),
};
