import { and, eq, inArray, notInArray } from "drizzle-orm";
import {
  companies,
  companyDetails,
  familyAccess,
  otherAssets,
  projects,
  properties,
} from "../../../drizzle/schema";
import {
  computePortfolioWealth,
  type PortfolioWealth,
} from "../../../shared/domain/portfolio-wealth";
import { requireDatabase } from "../_shared/database";

export type ManagedWealth = PortfolioWealth;

const EMPTY_MANAGED_WEALTH: ManagedWealth = {
  properties: 0,
  companies: 0,
  otherAssets: 0,
  total: 0,
};

export async function getClientFamilyIds(userId: number): Promise<string[]> {
  const db = await requireDatabase();
  const accessRows = await db
    .select({ familyId: familyAccess.familyId })
    .from(familyAccess)
    .where(eq(familyAccess.userId, userId));
  return accessRows.map(accessRow => accessRow.familyId);
}

/**
 * Patrimônio sob Gestão dos projetos ativos (fonte única via computePortfolioWealth).
 */
export async function getManagedWealth(
  allowedFamilyIds?: string[]
): Promise<ManagedWealth> {
  const db = await requireDatabase();
  if (allowedFamilyIds !== undefined && allowedFamilyIds.length === 0) {
    return { ...EMPTY_MANAGED_WEALTH };
  }

  const projectRows = await db
    .select({ familyId: projects.familyId, status: projects.status })
    .from(projects);
  const inactiveFamilyIds = projectRows
    .filter(row => row.status !== "ATIVO")
    .map(row => row.familyId);

  const scopeFilter = <T extends typeof properties.familyId | typeof companies.familyId | typeof otherAssets.familyId>(
    column: T
  ) =>
    and(
      allowedFamilyIds ? inArray(column, allowedFamilyIds) : undefined,
      inactiveFamilyIds.length ? notInArray(column, inactiveFamilyIds) : undefined
    );

  const [propertyRows, companyBalanceRows, assetRows] = await Promise.all([
    db
      .select({ marketValue: properties.marketValue })
      .from(properties)
      .where(scopeFilter(properties.familyId)),
    db
      .select({
        cashAndEquivalents: companyDetails.cashAndEquivalents,
        inventory: companyDetails.inventory,
        accountsReceivable: companyDetails.accountsReceivable,
        investments: companyDetails.investments,
        fixedAssets: companyDetails.fixedAssets,
        retainedEarnings: companyDetails.retainedEarnings,
        taxLiabilities: companyDetails.taxLiabilities,
        laborLiabilities: companyDetails.laborLiabilities,
        financing: companyDetails.financing,
      })
      .from(companyDetails)
      .innerJoin(companies, eq(companies.id, companyDetails.companyId))
      .where(scopeFilter(companies.familyId)),
    db
      .select({ declaredValue: otherAssets.declaredValue })
      .from(otherAssets)
      .where(scopeFilter(otherAssets.familyId)),
  ]);

  return computePortfolioWealth({
    properties: propertyRows,
    companyDetails: companyBalanceRows,
    otherAssets: assetRows,
  });
}

export async function getClientManagedWealth(userId: number) {
  return getManagedWealth(await getClientFamilyIds(userId));
}
