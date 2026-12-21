import { protectedProcedure } from "../../_core/trpc";
import { requirePermission } from "../access/authorization";
import { assertPersonInFamily } from "../access/entity-guards";
import { assertFamilyAccess } from "../access/family-access";
import { Permission } from "../../../shared/domain/permissions";
import { badRequest, notFound } from "../_shared/errors";
import { recordAudit } from "../audit/audit-repository";
import { listCertidaoRecords } from "../certidoes/certidao-repository";
import { computeCompanyCategories, reconcileEntityDocuments } from "../documents/document-requirements";
import { listPeopleByFamily } from "../people/person-repository";
import { companyDetailsIdSchema, companyDetailsUpsertSchema } from "./company-details";
import { computePerShare, getCompanyDetailsRecord, upsertCompanyDetailsRecord } from "./company-details-repository";
import { getCompanyPropertyLink, getCompanyRecord, listStakeholderRecords } from "./company-repository";

async function requireCompany(companyId: string) {
  const company = await getCompanyRecord(companyId);
  if (!company) throw notFound("Sociedade não encontrada.");
  return company;
}

export const companyDetailsProcedures = {
  getDetails: protectedProcedure.input(companyDetailsIdSchema).query(async ({ ctx, input }) => {
    const company = await requireCompany(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    const [details, stakeholders, certidoes, people, propertyLink] = await Promise.all([
      getCompanyDetailsRecord(company.id).catch(() => null),
      listStakeholderRecords(company.id).catch(() => []),
      listCertidaoRecords(company.familyId).catch(() => []),
      listPeopleByFamily(company.familyId).catch(() => []),
      getCompanyPropertyLink(company.familyId, company.id).catch(() => ({ propertyCount: 0, propertyValue: 0 })),
    ]);
    const names = new Map(people.map(person => [person.id, person.fullName]));
    return {
      company: { id: company.id, legalName: company.legalName, taxNumber: company.taxNumber, isOffshore: company.isOffshore },
      details, propertyCount: propertyLink.propertyCount, propertyValue: propertyLink.propertyValue,
      stakeholders: stakeholders.map(stakeholder => ({
        ...stakeholder,
        displayName: stakeholder.externalName ?? (stakeholder.personId ? names.get(stakeholder.personId) ?? null : null),
      })),
      certidoes: certidoes.filter(row => row.scope === "SOCIEDADE" && row.subjectId === company.id),
      perShare: computePerShare(details ?? {}),
      people: people.map(person => ({ id: person.id, fullName: person.fullName })),
    };
  }),
  upsertDetails: protectedProcedure.input(companyDetailsUpsertSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_UPSERT_DETAILS);
    const company = await requireCompany(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    if (input.fields.administrator1PersonId) await assertPersonInFamily(input.fields.administrator1PersonId, company.familyId);
    if (input.fields.administrator2PersonId) await assertPersonInFamily(input.fields.administrator2PersonId, company.familyId);
    if (company.isOffshore) {
      if (!input.fields.jurisdiction) throw badRequest("Informe a jurisdição da sociedade offshore.");
      if (!input.fields.companyNumber) throw badRequest("Informe o identificador estrangeiro (company number).");
      if (input.fields.taxRegime) throw badRequest("Sociedade offshore não usa regime tributário brasileiro.");
    }
    await upsertCompanyDetailsRecord({ companyId: company.id, fields: input.fields });
    const { created, removed } = await reconcileEntityDocuments({
      familyId: company.familyId, entityType: "SOCIEDADE", entityId: company.id,
      categories: computeCompanyCategories({ isOffshore: company.isOffshore, societaryType: input.fields.societaryType ?? null }),
    });
    await recordAudit({
      action: "DETALHES_HOLDING_SALVOS", entityType: "SOCIEDADE", entityId: company.id,
      actorUserId: user.id, familyId: company.familyId,
      metadata: { isOffshore: company.isOffshore, capitalSocial: input.fields.capitalSocial ?? 0, requirementsCreated: created, requirementsRemoved: removed },
    });
    return { success: true };
  }),
};
