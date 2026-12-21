import { TRPCError } from "@trpc/server";
import { Permission } from "../../../shared/domain/permissions";
import { protectedProcedure } from "../../_core/trpc";
import { badRequest } from "../_shared/errors";
import { requirePermission } from "../access/authorization";
import { assertFamilyAccess } from "../access/family-access";
import { recordAudit } from "../audit/audit-repository";
import { ensureCertidoesForSubject } from "../certidoes/certidao-repository";
import { reconcileEntityDocuments } from "../documents/document-requirements";
import { computePersonCategories } from "../documents/person-document-categories";
import { removePersonRecord } from "./person-delete-repository";
import {
  addPersonRecord,
  getPersonRecord,
  setPrimaryContact,
  updatePersonRecord,
} from "./person-repository";
import {
  personInputSchema,
  personUpdateSchema,
  removePersonSchema,
  setPrimaryContactSchema,
} from "./person-types";

async function runPersonMutation<T>(action: () => Promise<T>, fallback: string): Promise<T> {
  try {
    return await action();
  } catch (error) {
    if (error instanceof TRPCError) throw error;
    throw badRequest(error instanceof Error ? error.message : fallback);
  }
}

export const personWriteProcedures = {
  create: protectedProcedure.input(personInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PEOPLE_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    const personId = await runPersonMutation(() => addPersonRecord(input), "Erro ao cadastrar pessoa.");
    await ensureCertidoesForSubject({ familyId: input.familyId, scope: "PESSOA", subjectId: personId });
    const person = await getPersonRecord(personId);
    await recordAudit({
      action: "PESSOA_CRIADA", entityType: "PESSOA", entityId: personId, actorUserId: user.id,
      familyId: input.familyId, metadata: { isDependent: person?.isDependent ?? false },
    });
    return { personId };
  }),
  update: protectedProcedure.input(personUpdateSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PEOPLE_UPDATE);
    await assertFamilyAccess(ctx, input.familyId);
    const result = await runPersonMutation(() => updatePersonRecord(input), "Erro ao atualizar pessoa.");
    const person = await getPersonRecord(input.personId);
    const reconciled = person
      ? await reconcileEntityDocuments({
          familyId: input.familyId, entityType: "PESSOA", entityId: input.personId,
          categories: computePersonCategories({ vinculo: person.vinculo, civilStatus: person.civilStatus }),
        })
      : { created: 0, removed: 0 };
    await recordAudit({
      action: "PESSOA_ATUALIZADA", entityType: "PESSOA", entityId: input.personId, actorUserId: user.id,
      familyId: input.familyId,
      metadata: {
        migratedFiles: result.migratedFiles, requirementsCreated: reconciled.created,
        requirementsRemoved: reconciled.removed, isDependent: person?.isDependent ?? false,
      },
    });
    return result;
  }),
  remove: protectedProcedure.input(removePersonSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PEOPLE_REMOVE);
    await assertFamilyAccess(ctx, input.familyId);
    const result = await runPersonMutation(() => removePersonRecord(input.familyId, input.personId), "Erro ao excluir pessoa.");
    await recordAudit({
      action: "PESSOA_EXCLUIDA", entityType: "PESSOA", entityId: input.personId, actorUserId: user.id,
      familyId: input.familyId, metadata: { archivedDocuments: result.archivedDocuments },
    });
    return result;
  }),
  setPrimaryContact: protectedProcedure.input(setPrimaryContactSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PEOPLE_SET_PRIMARY_CONTACT);
    const { migratedFiles } = await runPersonMutation(() => setPrimaryContact(input), "Erro ao definir titular.");
    await recordAudit({
      action: "TITULAR_FAMILIA_DEFINIDO", entityType: "PESSOA", entityId: input.personId,
      actorUserId: user.id, familyId: input.familyId, metadata: { migratedFiles },
    });
    return { success: true, migratedFiles };
  }),
};
