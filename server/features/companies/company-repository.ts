import { and, count, eq, isNotNull, sql } from "drizzle-orm";
import type { z } from "zod";
import {
  companies,
  companyDetails,
  properties,
  propertyOwners,
} from "../../../drizzle/schema";
import { toNumberOrNull } from "../../../shared/domain/company-valuation";
import { onlyDigits } from "../../../shared/validation/digitos";
import { requireDatabase } from "../_shared/database";
import { conflict } from "../_shared/errors";
import { createId } from "../_shared/ids";
import type { companyInputSchema } from "./company-types";

export { removeCompanyRecord } from "./company-delete-repository";
export {
  createStakeholderRecord,
  listStakeholderRecords,
  normalizeName,
  removeStakeholderRecord,
  updateStakeholderRecord,
} from "./company-stakeholder-repository";

export function normalizeTaxNumber(value: string | null | undefined): string | null {
  return onlyDigits(value ?? "") || null;
}

export async function createCompanyRecord(input: z.infer<typeof companyInputSchema>) {
  const db = await requireDatabase();
  const id = createId();
  const taxNumber = normalizeTaxNumber(input.taxNumber);

  if (taxNumber) {
    const sameFamily = await db
      .select({ id: companies.id, taxNumber: companies.taxNumber })
      .from(companies)
      .where(eq(companies.familyId, input.familyId));
    if (sameFamily.some(row => normalizeTaxNumber(row.taxNumber) === taxNumber)) {
      throw conflict("Já existe uma sociedade com este CNPJ nesta família.");
    }
  }

  await db.insert(companies).values({ ...input, id, taxNumber });
  return id;
}

export async function getCompanyRecord(companyId: string) {
  const db = await requireDatabase();
  const [result] = await db.select().from(companies).where(eq(companies.id, companyId)).limit(1);
  return result ?? null;
}

export type CompanyPropertyLink = { propertyCount: number; propertyValue: number };
const EMPTY_PROPERTY_LINK: CompanyPropertyLink = { propertyCount: 0, propertyValue: 0 };

export async function listCompanyPropertyLinks(familyId: string) {
  const db = await requireDatabase();
  const rows = await db
    .select({
      companyId: propertyOwners.companyId,
      propertyCount: count(propertyOwners.id),
      propertyValue: sql<string | null>`sum(${properties.marketValue} * ${propertyOwners.ownershipPercentage} / 100)`,
    })
    .from(propertyOwners)
    .innerJoin(properties, eq(properties.id, propertyOwners.propertyId))
    .where(and(eq(properties.familyId, familyId), isNotNull(propertyOwners.companyId)))
    .groupBy(propertyOwners.companyId);

  const links = new Map<string, CompanyPropertyLink>();
  for (const row of rows) {
    if (!row.companyId) continue;
    links.set(row.companyId, {
      propertyCount: Number(row.propertyCount ?? 0),
      propertyValue: toNumberOrNull(row.propertyValue) ?? 0,
    });
  }
  return links;
}

export async function getCompanyPropertyLink(familyId: string, companyId: string) {
  const links = await listCompanyPropertyLinks(familyId);
  return links.get(companyId) ?? EMPTY_PROPERTY_LINK;
}

export async function listCompanyRecords(familyId: string) {
  const db = await requireDatabase();
  const rows = await db
    .select({
      id: companies.id, familyId: companies.familyId, legalName: companies.legalName,
      taxNumber: companies.taxNumber, isOffshore: companies.isOffshore,
      createdAt: companies.createdAt, updatedAt: companies.updatedAt,
      taxRegime: companyDetails.taxRegime, capitalSocial: companyDetails.capitalSocial,
      shareQuantity: companyDetails.shareQuantity, equity: companyDetails.equity,
      cashAndEquivalents: companyDetails.cashAndEquivalents, inventory: companyDetails.inventory,
      accountsReceivable: companyDetails.accountsReceivable, investments: companyDetails.investments,
      fixedAssets: companyDetails.fixedAssets, retainedEarnings: companyDetails.retainedEarnings,
      taxLiabilities: companyDetails.taxLiabilities, laborLiabilities: companyDetails.laborLiabilities,
      financing: companyDetails.financing, notes: companyDetails.notes,
    })
    .from(companies)
    .leftJoin(companyDetails, eq(companyDetails.companyId, companies.id))
    .where(eq(companies.familyId, familyId));

  const propertyLinks = await listCompanyPropertyLinks(familyId);
  return rows.map(row => ({ ...row, ...(propertyLinks.get(row.id) ?? EMPTY_PROPERTY_LINK) }));
}
