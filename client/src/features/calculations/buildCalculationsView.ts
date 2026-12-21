import { toNumberOrNull } from "@shared/domain/company-valuation";
import {
  computeCompanyMarketValues, computeMembersWealth, computePatriarchWealth,
  computePropertyOwnerTotals, isPatriarch,
} from "@shared/domain/family-wealth-calculator";
import { computeMultiStateSuccessionTax, computePropertyIndividualItcmd } from "@shared/domain/itcmd-multistate";
import { computePropertyTaxMetrics, computeRentalPortfolio, isIbsCbsTriggered, RENTAL_UTILITY } from "@shared/domain/property-tax-engine";
import type { FamilyCalculationsData } from "../../../../server/features/calculations/calculations-repository";
import { buildCompanyTaxRows } from "./buildCompanyTaxRows";
import type { CalculationsView, PropertyTaxRow } from "./types";

function mapPropertyOwners(calcPayload: FamilyCalculationsData) {
  const companyOwnersByProperty = new Map<string, string>();
  const ownersLabelByProperty = new Map<string, string>();

  for (const property of calcPayload.properties) {
    const propOwners = calcPayload.owners.filter(owner => owner.propertyId === property.id);
    const companyOwner = propOwners.find(owner => Boolean(owner.companyId));
    if (companyOwner?.companyId) {
      companyOwnersByProperty.set(property.id, companyOwner.companyId);
      const company = calcPayload.companies.find(entry => entry.id === companyOwner.companyId);
      ownersLabelByProperty.set(property.id, company?.legalName ?? "Sociedade");
    } else {
      const names = propOwners
        .map(owner => calcPayload.people.find(person => person.id === owner.personId)?.fullName)
        .filter(Boolean);
      ownersLabelByProperty.set(property.id, names.join(", ") || "—");
    }
  }
  return { companyOwnersByProperty, ownersLabelByProperty };
}

export function buildCalculationsView(calcPayload: FamilyCalculationsData): CalculationsView {
  const patriarchUf =
    calcPayload.people.find(person => person.isPrimaryContact || person.vinculo === "TITULAR")?.uf ||
    calcPayload.properties.find(property => property.uf)?.uf || "SP";

  const portfolio = computeRentalPortfolio(calcPayload.properties);
  const ibsCbsTriggered = isIbsCbsTriggered(portfolio);
  const patriarch = computePatriarchWealth(calcPayload);
  const companyMarketValues = computeCompanyMarketValues(calcPayload.companies, calcPayload.properties, calcPayload.owners);
  const { companyOwnersByProperty, ownersLabelByProperty } = mapPropertyOwners(calcPayload);
  const bracketsByUf = calcPayload.itcmdBracketsByUf;

  const properties: PropertyTaxRow[] = calcPayload.properties.map(property => {
    const marketValue = toNumberOrNull(property.marketValue) ?? 0;
    const uf = (property.uf?.trim() || patriarchUf).toUpperCase();
    const itcmdInd = computePropertyIndividualItcmd({ marketValue, uf }, patriarchUf, bracketsByUf?.[uf]);
    return {
      propertyId: property.id, description: property.description,
      ownerName: ownersLabelByProperty.get(property.id) ?? "—",
      marketValue, isRental: property.utility === RENTAL_UTILITY,
      itbiRate: toNumberOrNull(property.itbiRate), hasLaudemio: Boolean(property.hasLaudemio),
      laudemioRate: toNumberOrNull(property.laudemioRate),
      emolumentsValue: toNumberOrNull(property.emolumentsValue) ?? 0,
      irGcapValue: toNumberOrNull(property.irGcapValue) ?? 0,
      rentValue: toNumberOrNull(property.rentValue) ?? 0,
      uf, itcmdTax: itcmdInd.tax, itcmdRate: itcmdInd.rate,
      ...computePropertyTaxMetrics(property, { ibsCbsTriggered }),
    };
  });

  const pfProperties = properties.filter(property => !companyOwnersByProperty.has(property.propertyId));
  const multiStateItcmd = computeMultiStateSuccessionTax(
    pfProperties.map(property => ({ id: property.propertyId, description: property.description, marketValue: property.marketValue, uf: property.uf })),
    patriarch.companies + patriarch.otherAssets, patriarchUf, bracketsByUf
  );
  const { comparisonRows } = buildCompanyTaxRows(calcPayload, companyOwnersByProperty, companyMarketValues, pfProperties);

  return {
    patriarch, patriarchNames: calcPayload.people.filter(isPatriarch).map(person => person.fullName),
    members: computeMembersWealth(calcPayload), properties, comparisonRows,
    ownerTotals: computePropertyOwnerTotals(calcPayload), portfolio, ibsCbsTriggered, patriarchUf, multiStateItcmd,
  };
}
