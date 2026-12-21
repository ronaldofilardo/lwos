import { eq } from "drizzle-orm";
import {
  companies,
  companyStakeholders,
  properties,
  propertyOwners,
} from "../../../drizzle/schema";
import type { ItcmdBracketRule } from "../../../shared/domain/itcmd-types";
import { requireDatabase } from "../_shared/database";
import { listAssetRecords } from "../assets/assets-repository";
import { listCompanyRecords } from "../companies/company-repository";
import { listPeopleByFamily } from "../people/person-repository";
import { listPropertyRecords } from "../properties/property-repository";
import { getBracketsByUf } from "../setup/itcmd-repository";

export type FamilyCalculationsData = Awaited<
  ReturnType<typeof getFamilyCalculationsData>
>;

async function listFamilyPropertyOwners(familyId: string) {
  const db = await requireDatabase();
  return db
    .select({
      propertyId: propertyOwners.propertyId,
      personId: propertyOwners.personId,
      companyId: propertyOwners.companyId,
      ownershipPercentage: propertyOwners.ownershipPercentage,
    })
    .from(propertyOwners)
    .innerJoin(properties, eq(properties.id, propertyOwners.propertyId))
    .where(eq(properties.familyId, familyId));
}

async function listFamilyCompanyShares(familyId: string) {
  const db = await requireDatabase();
  return db
    .select({
      companyId: companyStakeholders.companyId,
      personId: companyStakeholders.personId,
      percentage: companyStakeholders.percentage,
    })
    .from(companyStakeholders)
    .innerJoin(companies, eq(companies.id, companyStakeholders.companyId))
    .where(eq(companies.familyId, familyId));
}

async function loadItcmdBracketsByUf(
  ufs: (string | null | undefined)[]
): Promise<Record<string, ItcmdBracketRule[]>> {
  const normalized = ufs
    .map(uf => uf?.trim().toUpperCase())
    .filter((uf): uf is string => Boolean(uf));
  const uniqueUfs = Array.from(new Set(["SP", ...normalized]));
  const entries = await Promise.all(
    uniqueUfs.map(async uf => [uf, await getBracketsByUf(uf)] as const)
  );
  return Object.fromEntries(entries);
}

export async function getFamilyCalculationsData(familyId: string) {
  const [people, propertyRows, owners, companyRows, shares, assets] =
    await Promise.all([
      listPeopleByFamily(familyId),
      listPropertyRecords(familyId),
      listFamilyPropertyOwners(familyId),
      listCompanyRecords(familyId),
      listFamilyCompanyShares(familyId),
      listAssetRecords(familyId),
    ]);

  const itcmdBracketsByUf = await loadItcmdBracketsByUf([
    ...people.map(person => person.uf),
    ...propertyRows.map(property => property.uf),
  ]);

  return {
    people: people.map(person => ({
      id: person.id,
      fullName: person.fullName,
      vinculo: person.vinculo,
      isPrimaryContact: person.isPrimaryContact,
      uf: person.uf,
    })),
    properties: propertyRows,
    owners,
    companies: companyRows,
    shares: shares.filter(share => share.personId !== null),
    assets,
    itcmdBracketsByUf,
  };
}
