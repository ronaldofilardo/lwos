import { getCompanyRecord, listCompanyRecords, listStakeholderRecords, createCompanyRecord, createStakeholderRecord, updateStakeholderRecord, removeStakeholderRecord, removeCompanyRecord, normalizeName } from "../company-repository";
import { getCompanyDetailsRecord, upsertCompanyDetailsRecord, computePerShare } from "../company-details-repository";
import { listCertidaoRecords, ensureCertidoesForSubject } from "../../certidoes/certidao-repository";
import { listPeopleByFamily } from "../../people/person-repository";
import { getCompanyPropertyLink } from "../company-repository";
import { reconcileEntityDocuments, computeCompanyCategories } from "../../documents/document-requirements";
import { fetchCompanyByCnpj } from "../brasilapi-client";
import { mapBrasilApiToCompanyData } from "../brasilapi-mapper";
import { recordAudit } from "../../audit/audit-repository";
import { requirePermission } from "../../access/authorization";
import { assertFamilyAccess } from "../../access/family-access";
import { Permission } from "../../../../shared/domain/permissions";
import type {
  CompanyDTO,
  CompanyListDTO,
  CompanyDetailsDTO,
  CompanyStakeholderDTO,
  CompanyCertidaoDTO,
  CompanyPerShareDTO,
  CompanyPersonDTO,
} from "../dto";
import type { CompanyRow, CompanyDetailsRow, CompanyStakeholderRow } from "../types";

function mapCompanyRowToListDTO(row: CompanyRow): CompanyListDTO {
  return {
    id: row.id,
    familyId: row.familyId,
    legalName: row.legalName,
    taxNumber: row.taxNumber,
    isOffshore: row.isOffshore,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    taxRegime: null,
    capitalSocial: null,
    shareQuantity: null,
    equity: null,
    cashAndEquivalents: null,
    inventory: null,
    accountsReceivable: null,
    investments: null,
    fixedAssets: null,
    retainedEarnings: null,
    taxLiabilities: null,
    laborLiabilities: null,
    financing: null,
    notes: null,
    propertyCount: 0,
    propertyValue: 0,
  };
}

function mapCompanyDetailsRowToDTO(details: CompanyDetailsRow | null): CompanyDetailsDTO | null {
  if (!details) return null;
  return {
    nire: details.nire,
    uf: details.uf as CompanyDetailsDTO["uf"],
    sede: details.sede,
    cep: details.cep,
    street: details.street,
    number: details.number,
    complement: details.complement,
    district: details.district,
    city: details.city,
    societaryType: details.societaryType as CompanyDetailsDTO["societaryType"],
    taxRegime: details.taxRegime as CompanyDetailsDTO["taxRegime"],
    corporatePurpose: details.corporatePurpose,
    capitalSocial: details.capitalSocial ? Number(details.capitalSocial) : null,
    shareQuantity: details.shareQuantity ? Number(details.shareQuantity) : null,
    administrator1PersonId: details.administrator1PersonId,
    administrator2PersonId: details.administrator2PersonId,
    administrator1: details.administrator1,
    administrator2: details.administrator2,
    equity: details.equity ? Number(details.equity) : null,
    cashAndEquivalents: details.cashAndEquivalents ? Number(details.cashAndEquivalents) : null,
    inventory: details.inventory ? Number(details.inventory) : null,
    accountsReceivable: details.accountsReceivable ? Number(details.accountsReceivable) : null,
    investments: details.investments ? Number(details.investments) : null,
    fixedAssets: details.fixedAssets ? Number(details.fixedAssets) : null,
    retainedEarnings: details.retainedEarnings ? Number(details.retainedEarnings) : null,
    taxLiabilities: details.taxLiabilities ? Number(details.taxLiabilities) : null,
    laborLiabilities: details.laborLiabilities ? Number(details.laborLiabilities) : null,
    financing: details.financing ? Number(details.financing) : null,
    estimatedMarketValue: details.estimatedMarketValue ? Number(details.estimatedMarketValue) : null,
    companyNumber: details.companyNumber,
    jurisdiction: details.jurisdiction as CompanyDetailsDTO["jurisdiction"],
    residentAgent: details.residentAgent,
    notes: details.notes,
  };
}

function mapStakeholderRowToDTO(
  stakeholder: CompanyStakeholderRow,
  displayName: string | null
): CompanyStakeholderDTO {
  return {
    id: stakeholder.id,
    companyId: stakeholder.companyId,
    personId: stakeholder.personId,
    externalName: stakeholder.externalName,
    externalCpf: stakeholder.externalCpf,
    percentage: Number(stakeholder.percentage),
    displayName,
  };
}

export async function buscarEmpresaPorId(companyId: string): Promise<CompanyDTO | null> {
  const company = await getCompanyRecord(companyId);
  if (!company) return null;

  const [details, stakeholders, certidoes, people, propertyLink] = await Promise.all([
    getCompanyDetailsRecord(company.id).catch(() => null),
    listStakeholderRecords(company.id).catch(() => []),
    listCertidaoRecords(company.familyId).catch(() => []),
    listPeopleByFamily(company.familyId).catch(() => []),
    getCompanyPropertyLink(company.familyId, company.id).catch(() => ({
      propertyCount: 0,
      propertyValue: 0,
    })),
  ]);

  const names = new Map(people.map((person) => [person.id, person.fullName]));

  const stakeholderDTOs: CompanyStakeholderDTO[] = stakeholders.map((stakeholder) =>
    mapStakeholderRowToDTO(stakeholder, stakeholder.externalName ?? (stakeholder.personId ? names.get(stakeholder.personId) ?? null : null))
  );

  const certidaoDTOs: CompanyCertidaoDTO[] = certidoes
    .filter((row) => row.scope === "SOCIEDADE" && row.subjectId === company.id)
    .map((row) => ({
      id: row.id,
      familyId: row.familyId,
      scope: row.scope,
      subjectId: row.subjectId,
      type: row.type,
      status: row.status,
      validUntil: row.validUntil,
      documentId: row.documentId,
    }));

  const perShare = computePerShare(details ?? {});

  return {
    id: company.id,
    familyId: company.familyId,
    legalName: company.legalName,
    taxNumber: company.taxNumber,
    isOffshore: company.isOffshore,
    createdAt: company.createdAt,
    updatedAt: company.updatedAt,
    details: mapCompanyDetailsRowToDTO(details),
    propertyCount: propertyLink.propertyCount,
    propertyValue: propertyLink.propertyValue,
    stakeholders: stakeholderDTOs,
    certidoes: certidaoDTOs,
    perShare: {
      contabil: perShare.contabil,
      patrimonial: perShare.patrimonial,
      mercado: perShare.mercado,
    },
    people: people.map((person) => ({ id: person.id, fullName: person.fullName })),
  };
}

export async function listarEmpresasDaFamilia(familyId: string): Promise<CompanyListDTO[]> {
  const rows = await listCompanyRecords(familyId);
  return rows.map(mapCompanyRowToListDTO);
}

export async function buscarDetalhesEmpresa(companyId: string): Promise<CompanyDTO | null> {
  return buscarEmpresaPorId(companyId);
}

export async function criarEmpresa(input: {
  familyId: string;
  legalName: string;
  taxNumber?: string;
  isOffshore?: boolean;
}): Promise<{ companyId: string; fromApi: boolean }> {
  const companyId = await createCompanyRecord({
    familyId: input.familyId,
    legalName: input.legalName,
    taxNumber: input.taxNumber,
    isOffshore: input.isOffshore ?? false,
  });

  let fromApi = false;
  let mappedData: Awaited<ReturnType<typeof mapBrasilApiToCompanyData>> | null = null;

  if (!input.isOffshore && input.taxNumber) {
    const apiData = await fetchCompanyByCnpj(input.taxNumber);
    if (apiData) {
      fromApi = true;
      mappedData = mapBrasilApiToCompanyData(apiData);
    }
  }

  if (mappedData) {
    try {
      await upsertCompanyDetailsRecord({
        companyId,
        fields: {
          uf: mappedData.uf,
          sede: mappedData.sede,
          cep: mappedData.cep,
          street: mappedData.street,
          number: mappedData.number,
          complement: mappedData.complement,
          district: mappedData.district,
          city: mappedData.city,
          societaryType: mappedData.societaryType,
          taxRegime: mappedData.taxRegime,
          corporatePurpose: mappedData.corporatePurpose,
          capitalSocial: mappedData.capitalSocial,
          administrator1: mappedData.administrator1,
          administrator2: mappedData.administrator2,
        },
      });

      if (mappedData.stakeholders.length) {
        const people = (await listPeopleByFamily(input.familyId)) ?? [];
        for (const item of mappedData.stakeholders) {
          try {
            const match = people.find(
              (p) => normalizeName(p.fullName) === normalizeName(item.name)
            );
            await createStakeholderRecord({
              companyId,
              personId: match?.id,
              externalName: match ? undefined : item.name,
              percentage: 0,
            });
          } catch {
            // Ignora duplicidades pontuais de sócios
          }
        }
      }
    } catch {
      // Falha ao gravar detalhes da API não deve impedir a criação da sociedade
    }
  }

  if (!input.isOffshore) {
    await ensureCertidoesForSubject({
      familyId: input.familyId,
      scope: "SOCIEDADE",
      subjectId: companyId,
    });
  }

  const reconciled = await reconcileEntityDocuments({
    familyId: input.familyId,
    entityType: "SOCIEDADE",
    entityId: companyId,
    categories: computeCompanyCategories({
      isOffshore: input.isOffshore ?? false,
      societaryType: mappedData?.societaryType ?? null,
    }),
  });

  return { companyId, fromApi };
}

export async function removerEmpresa(familyId: string, companyId: string): Promise<{ archivedDocuments: number }> {
  return removeCompanyRecord(familyId, companyId);
}

export async function adicionarParticipacao(input: {
  companyId: string;
  personId?: string;
  externalName?: string;
  externalCpf?: string;
  percentage: number;
}): Promise<{ stakeholderId: string }> {
  const stakeholderId = await createStakeholderRecord(input);
  return { stakeholderId };
}

export async function atualizarParticipacao(input: {
  stakeholderId: string;
  companyId: string;
  personId?: string | null;
  externalName?: string | null;
  externalCpf?: string | null;
  percentage?: number;
}): Promise<{ success: boolean }> {
  await updateStakeholderRecord({
    ...input,
    personId: input.personId ?? undefined,
    externalName: input.externalName ?? undefined,
  });
  return { success: true };
}

export async function removerParticipacao(stakeholderId: string, companyId: string): Promise<{ success: boolean }> {
  await removeStakeholderRecord({ stakeholderId, companyId });
  return { success: true };
}

export async function salvarDetalhesEmpresa(input: {
  companyId: string;
  fields: Partial<CompanyDetailsDTO>;
}): Promise<{ success: boolean }> {
  const company = await getCompanyRecord(input.companyId);
  if (!company) throw new Error("Sociedade não encontrada");

  await upsertCompanyDetailsRecord({ companyId: input.companyId, fields: input.fields as any });

  await reconcileEntityDocuments({
    familyId: company.familyId,
    entityType: "SOCIEDADE",
    entityId: company.id,
    categories: computeCompanyCategories({
      isOffshore: company.isOffshore,
      societaryType: input.fields.societaryType ?? null,
    }),
  });

  return { success: true };
}

export async function consultarCnpj(cnpj: string) {
  const apiData = await fetchCompanyByCnpj(cnpj);
  if (!apiData) return null;
  return mapBrasilApiToCompanyData(apiData);
}