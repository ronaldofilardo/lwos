import { round2 } from "../validation/dinheiro";
import { computeEstimatedValue, computeMarketValue, toNumberOrNull } from "./company-valuation";
import type {
  WealthBreakdown,
  WealthCompany,
  WealthNum,
  WealthOwnership,
  WealthPerson,
  WealthProperty,
} from "./family-wealth-types";

export function isPatriarch(person: WealthPerson): boolean {
  return (
    person.vinculo === "TITULAR" ||
    person.vinculo === "CONJUGE" ||
    person.isPrimaryContact === true
  );
}

export function shareOfValue(value: WealthNum, percentage: WealthNum): number {
  return round2(((toNumberOrNull(value) ?? 0) * (toNumberOrNull(percentage) ?? 0)) / 100);
}

export function emptyBreakdown(): WealthBreakdown {
  return { properties: 0, companies: 0, otherAssets: 0, total: 0 };
}

export function closeBreakdown(partial: Omit<WealthBreakdown, "total">): WealthBreakdown {
  return { ...partial, total: round2(partial.properties + partial.companies + partial.otherAssets) };
}

export function computeCompanyPropertyValues(
  properties: WealthProperty[],
  owners: WealthOwnership[]
): Map<string, number> {
  const marketValueByProperty = new Map(properties.map(property => [property.id, property.marketValue]));
  const values = new Map<string, number>();
  for (const owner of owners) {
    if (!owner.companyId) continue;
    const marketValue = marketValueByProperty.get(owner.propertyId ?? "");
    if (marketValue === undefined) continue;
    values.set(
      owner.companyId,
      round2((values.get(owner.companyId) ?? 0) + shareOfValue(marketValue, owner.ownershipPercentage))
    );
  }
  return values;
}

export function computeCompanyMarketValues(
  companies: WealthCompany[],
  properties: WealthProperty[],
  owners: WealthOwnership[]
): Map<string, number> {
  const propertyValues = computeCompanyPropertyValues(properties, owners);
  const values = new Map<string, number>();
  for (const company of companies) {
    const propertyValue = propertyValues.get(company.id) ?? toNumberOrNull(company.propertyValue) ?? 0;
    values.set(company.id, computeMarketValue(computeEstimatedValue(company), propertyValue) ?? 0);
  }
  return values;
}
