import { recordAudit } from "../audit/audit-repository";
import { ensureCertidoesForSubject } from "../certidoes/certidao-repository";
import { computeCompanyCategories, reconcileEntityDocuments } from "../documents/document-requirements";
import { listPeopleByFamily } from "../people/person-repository";
import { fetchCompanyByCnpj } from "./brasilapi-client";
import { mapBrasilApiToCompanyData, type MappedCompanyData } from "./brasilapi-mapper";
import { upsertCompanyDetailsRecord } from "./company-details-repository";
import { createCompanyRecord, createStakeholderRecord, normalizeName } from "./company-repository";

async function syncApiDetailsAndStakeholders(
  familyId: string,
  companyId: string,
  mapped: MappedCompanyData
) {
  try {
    await upsertCompanyDetailsRecord({
      companyId,
      fields: {
        uf: mapped.uf, sede: mapped.sede, cep: mapped.cep, street: mapped.street,
        number: mapped.number, complement: mapped.complement, district: mapped.district,
        city: mapped.city, societaryType: mapped.societaryType, taxRegime: mapped.taxRegime,
        corporatePurpose: mapped.corporatePurpose, capitalSocial: mapped.capitalSocial,
        administrator1: mapped.administrator1, administrator2: mapped.administrator2,
      },
    });
    if (!mapped.stakeholders.length) return;
    const people = (await listPeopleByFamily(familyId)) ?? [];
    for (const stakeholder of mapped.stakeholders) {
      try {
        const match = people.find(person => normalizeName(person.fullName) === normalizeName(stakeholder.name));
        await createStakeholderRecord({
          companyId,
          personId: match?.id,
          externalName: match ? undefined : stakeholder.name,
          percentage: 0,
        });
      } catch {
        // Ignora duplicidades pontuais de sócios
      }
    }
  } catch {
    // Falha ao gravar detalhes da API não impede a criação da sociedade.
  }
}

export async function createCompanyWithIntegration(
  userId: number,
  input: { familyId: string; legalName: string; taxNumber?: string; isOffshore: boolean }
) {
  const apiPayload = !input.isOffshore && input.taxNumber ? await fetchCompanyByCnpj(input.taxNumber) : null;
  const mapped = apiPayload ? mapBrasilApiToCompanyData(apiPayload) : null;
  const fromApi = Boolean(apiPayload);
  const companyId = await createCompanyRecord({
    ...input,
    legalName: mapped?.legalName || input.legalName,
  });

  if (mapped) await syncApiDetailsAndStakeholders(input.familyId, companyId, mapped);
  if (!input.isOffshore) {
    await ensureCertidoesForSubject({ familyId: input.familyId, scope: "SOCIEDADE", subjectId: companyId });
  }
  const reconciled = await reconcileEntityDocuments({
    familyId: input.familyId,
    entityType: "SOCIEDADE",
    entityId: companyId,
    categories: computeCompanyCategories({ isOffshore: input.isOffshore, societaryType: mapped?.societaryType ?? null }),
  });
  await recordAudit({
    action: "SOCIEDADE_CRIADA", entityType: "SOCIEDADE", entityId: companyId,
    actorUserId: userId, familyId: input.familyId,
    metadata: { isOffshore: input.isOffshore, requirements: reconciled.created, fromApi },
  });
  return { companyId, fromApi };
}
