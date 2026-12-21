import { round2 } from "../validation/dinheiro";
import { toNumberOrNull } from "./company-valuation";
import { computeIntegralizationCost } from "./property-tax-engine";
import {
  closeBreakdown,
  computeCompanyMarketValues,
  emptyBreakdown,
  isPatriarch,
  shareOfValue,
} from "./family-wealth-company";
import type { MemberWealthRow, OwnerTotalsRow, WealthBreakdown, WealthInput } from "./family-wealth-types";

export type {
  MemberWealthRow, OwnerTotalsRow, WealthAsset, WealthBreakdown, WealthCompany,
  WealthCompanyShare, WealthInput, WealthOwnership, WealthPerson, WealthProperty,
} from "./family-wealth-types";
export {
  computeCompanyMarketValues, computeCompanyPropertyValues, isPatriarch, shareOfValue,
} from "./family-wealth-company";

function sumForIds(
  ids: Set<string>,
  input: WealthInput,
  marketValueByProperty: Map<string, WealthInput["properties"][number]["marketValue"]>,
  companyMarketValues: Map<string, number>
): WealthBreakdown {
  let properties = 0;
  for (const owner of input.owners) {
    if (!owner.personId || !ids.has(owner.personId)) continue;
    const marketValue = marketValueByProperty.get(owner.propertyId ?? "");
    if (marketValue !== undefined) properties += shareOfValue(marketValue, owner.ownershipPercentage);
  }
  let companies = 0;
  for (const share of input.shares) {
    if (!share.personId || !ids.has(share.personId)) continue;
    companies += shareOfValue(companyMarketValues.get(share.companyId) ?? 0, share.percentage);
  }
  let otherAssets = 0;
  for (const asset of input.assets) {
    if (ids.has(asset.ownerPersonId)) otherAssets += toNumberOrNull(asset.declaredValue) ?? 0;
  }
  return closeBreakdown({ properties: round2(properties), companies: round2(companies), otherAssets: round2(otherAssets) });
}

export function computePatriarchWealth(input: WealthInput): WealthBreakdown {
  const patriarchIds = new Set(input.people.filter(isPatriarch).map(person => person.id));
  if (patriarchIds.size === 0) return emptyBreakdown();
  const marketValueByProperty = new Map(input.properties.map(property => [property.id, property.marketValue]));
  const companyMarketValues = computeCompanyMarketValues(input.companies, input.properties, input.owners);
  return sumForIds(patriarchIds, input, marketValueByProperty, companyMarketValues);
}

export function computeMembersWealth(input: WealthInput): MemberWealthRow[] {
  const companyMarketValues = computeCompanyMarketValues(input.companies, input.properties, input.owners);
  const marketValueByProperty = new Map(input.properties.map(property => [property.id, property.marketValue]));
  return input.people.map(person => ({
    personId: person.id,
    personName: person.fullName,
    ...sumForIds(new Set([person.id]), input, marketValueByProperty, companyMarketValues),
  }));
}

export function computePropertyOwnerTotals(
  input: Pick<WealthInput, "people" | "properties" | "owners">
): OwnerTotalsRow[] {
  const propertyById = new Map(input.properties.map(property => [property.id, property]));
  return input.people.map(person => {
    let irpfValue = 0;
    let marketValue = 0;
    let monthlyRent = 0;
    let integralizationCost = 0;
    for (const owner of input.owners) {
      if (owner.personId !== person.id) continue;
      const property = propertyById.get(owner.propertyId ?? "");
      if (!property) continue;
      irpfValue += shareOfValue(property.irpfBalanceValue, owner.ownershipPercentage);
      marketValue += shareOfValue(property.marketValue, owner.ownershipPercentage);
      monthlyRent += shareOfValue(property.rentValue, owner.ownershipPercentage);
      integralizationCost += shareOfValue(computeIntegralizationCost(property), owner.ownershipPercentage);
    }
    return {
      personId: person.id, personName: person.fullName,
      irpfValue: round2(irpfValue), marketValue: round2(marketValue),
      monthlyRent: round2(monthlyRent), integralizationCost: round2(integralizationCost),
    };
  });
}
