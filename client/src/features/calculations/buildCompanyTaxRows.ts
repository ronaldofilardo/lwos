import { toNumberOrNull } from "@shared/domain/company-valuation";
import type { FamilyCalculationsData } from "../../../../server/features/calculations/calculations-repository";
import type {
  CompanyTaxRow,
  ComparisonRow,
  PropertyTaxRow,
} from "./types";

const ROW_DATA_KEY = "entry" as const;

export function buildCompanyTaxRows(
  calcPayload: FamilyCalculationsData,
  companyOwnersByProperty: Map<string, string>,
  companyMarketValues: Map<string, number>,
  pfProperties: PropertyTaxRow[]
): { companyRows: CompanyTaxRow[]; comparisonRows: ComparisonRow[] } {
  const uniqueCompanyOwnerIds = new Set(companyOwnersByProperty.values());
  const companyRows: CompanyTaxRow[] = Array.from(uniqueCompanyOwnerIds).map(
    companyId => {
      const company = calcPayload.companies.find(entry => entry.id === companyId);
      const ownedProperties = calcPayload.properties.filter(
        property => companyOwnersByProperty.get(property.id) === companyId
      );
      const totalRentalRevenue = ownedProperties.reduce(
        (sum, property) => sum + (toNumberOrNull(property.rentValue) ?? 0),
        0
      );
      const shareholders = calcPayload.shares
        .filter(share => share.companyId === companyId)
        .map(
          share =>
            calcPayload.people.find(person => person.id === share.personId)?.fullName
        )
        .filter(Boolean);

      return {
        companyId,
        legalName: company?.legalName ?? "Sociedade",
        ownersLabel: shareholders.join(", ") || "Sócios da sociedade",
        marketValue: companyMarketValues.get(companyId) ?? 0,
        totalRentalRevenue,
        propertyCount: ownedProperties.length,
      };
    }
  );

  const comparisonRows: ComparisonRow[] = [
    ...pfProperties.map(propertyRow => ({
      kind: "property" as const,
      [ROW_DATA_KEY]: propertyRow,
    })),
    ...companyRows.map(companyRow => ({
      kind: "company" as const,
      [ROW_DATA_KEY]: companyRow,
    })),
  ];

  return { companyRows, comparisonRows };
}
