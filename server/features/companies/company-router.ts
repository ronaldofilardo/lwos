import { z } from "zod";
import { protectedProcedure, router } from "../../_core/trpc";
import { requirePermission } from "../access/authorization";
import { Permission } from "../../../shared/domain/permissions";
import { assertFamilyAccess } from "../access/family-access";
import { assertPersonInFamily } from "../access/entity-guards";
import { notFound } from "../_shared/errors";
import { recordAudit } from "../audit/audit-repository";
import {
  createStakeholderRecord, getCompanyRecord, listCompanyRecords,
  listStakeholderRecords, removeCompanyRecord, removeStakeholderRecord, updateStakeholderRecord,
} from "./company-repository";
import { companyInputSchema, removeCompanySchema } from "./company-types";
import { stakeholderDeleteSchema, stakeholderInputSchema, stakeholderUpdateSchema } from "./company-stakeholder";
import { fetchCompanyByCnpj } from "./brasilapi-client";
import { mapBrasilApiToCompanyData } from "./brasilapi-mapper";
import { createCompanyWithIntegration } from "./company-create-service";
import { companyDetailsProcedures } from "./company-details-procedures";

async function requireCompanyFamily(companyId: string) {
  const company = await getCompanyRecord(companyId);
  if (!company) throw notFound("Sociedade não encontrada.");
  return company;
}

export const companyRouter = router({
  lookupCnpj: protectedProcedure
    .input(z.object({ cnpj: z.string().min(14) }))
    .query(async ({ input }) => {
      const apiPayload = await fetchCompanyByCnpj(input.cnpj);
      return apiPayload ? mapBrasilApiToCompanyData(apiPayload) : null;
    }),
  list: protectedProcedure.input(z.object({ familyId: z.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return listCompanyRecords(input.familyId);
  }),
  stakeholders: protectedProcedure.input(z.object({ companyId: z.string() })).query(async ({ ctx, input }) => {
    const company = await requireCompanyFamily(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    try { return await listStakeholderRecords(input.companyId); } catch { return []; }
  }),
  create: protectedProcedure.input(companyInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    return createCompanyWithIntegration(user.id, input);
  }),
  remove: protectedProcedure.input(removeCompanySchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_REMOVE);
    await assertFamilyAccess(ctx, input.familyId);
    const result = await removeCompanyRecord(input.familyId, input.companyId);
    await recordAudit({
      action: "SOCIEDADE_EXCLUIDA", entityType: "SOCIEDADE", entityId: input.companyId,
      actorUserId: user.id, familyId: input.familyId, metadata: { archivedDocuments: result.archivedDocuments },
    });
    return result;
  }),
  addStakeholder: protectedProcedure.input(stakeholderInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_ADD_STAKEHOLDER);
    const company = await requireCompanyFamily(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    if (input.personId) await assertPersonInFamily(input.personId, company.familyId);
    const stakeholderId = await createStakeholderRecord(input);
    await recordAudit({
      action: "PARTICIPACAO_SOCIETARIA_REGISTRADA", entityType: "SOCIEDADE", entityId: input.companyId,
      actorUserId: user.id, familyId: company.familyId,
      metadata: { stakeholderId, percentage: input.percentage, personId: input.personId ?? "", externalName: input.externalName ?? "" },
    });
    return { stakeholderId };
  }),
  updateStakeholder: protectedProcedure.input(stakeholderUpdateSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_UPDATE_STAKEHOLDER);
    const company = await requireCompanyFamily(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    if (input.personId) await assertPersonInFamily(input.personId, company.familyId);
    await updateStakeholderRecord(input);
    await recordAudit({
      action: "PARTICIPACAO_SOCIETARIA_ATUALIZADA", entityType: "SOCIEDADE", entityId: input.companyId,
      actorUserId: user.id, familyId: company.familyId, metadata: { stakeholderId: input.stakeholderId },
    });
    return { success: true };
  }),
  removeStakeholder: protectedProcedure.input(stakeholderDeleteSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_REMOVE_STAKEHOLDER);
    const company = await requireCompanyFamily(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    await removeStakeholderRecord(input);
    await recordAudit({
      action: "PARTICIPACAO_SOCIETARIA_REMOVIDA", entityType: "SOCIEDADE", entityId: input.companyId,
      actorUserId: user.id, familyId: company.familyId, metadata: { stakeholderId: input.stakeholderId },
    });
    return { success: true };
  }),
  ...companyDetailsProcedures,
});
