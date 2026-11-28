import { useMemo } from "react";
import { trpc } from "@/lib/trpc";
import {
  computeCompanyMarketValues,
  computeMembersWealth,
  computePatriarchWealth,
  computePropertyOwnerTotals,
  isPatriarch,
} from "@shared/domain/family-wealth-calculator";
import {
  computePropertyTaxMetrics,
  computeRentalPortfolio,
  isIbsCbsTriggered,
  RENTAL_UTILITY,
} from "@shared/domain/property-tax-engine";
import {
  computeMultiStateSuccessionTax,
  computePropertyIndividualItcmd,
} from "@shared/domain/itcmd-multistate";
import { toNumberOrNull } from "@shared/domain/company-valuation";
import type { CalculationsView, ComparisonRow, CompanyTaxRow, PropertyTaxRow } from "../types";

export function useCalculationsData(familyId: string) {
  const query = trpc.calculations.getData.useQuery({ familyId });

  const view = useMemo<CalculationsView | null>(() => {
    const data = query.data;
    if (!data) return null;

    const patriarchUf =
      data.people.find(p => p.isPrimaryContact || p.vinculo === "TITULAR")?.uf ||
      data.properties.find(p => p.uf)?.uf || "SP";

    const portfolio = computeRentalPortfolio(data.properties);
    const ibsCbsTriggered = isIbsCbsTriggered(portfolio);
    const patriarch = computePatriarchWealth(data);
    const companyMarketValues = computeCompanyMarketValues(
      data.companies,
      data.properties,
      data.owners
    );

    // Mapeamento de titulares por imóvel (identifica titular PF vs Sociedade)
    const companyOwnersByProperty = new Map<string, string>();
    const ownersLabelByProperty = new Map<string, string>();

    for (const property of data.properties) {
      const propOwners = data.owners.filter(o => o.propertyId === property.id);
      const companyOwner = propOwners.find(o => Boolean(o.companyId));
      if (companyOwner?.companyId) {
        companyOwnersByProperty.set(property.id, companyOwner.companyId);
        const comp = data.companies.find(c => c.id === companyOwner.companyId);
        ownersLabelByProperty.set(property.id, comp?.legalName ?? "Sociedade");
      } else {
        const names = propOwners
          .map(o => data.people.find(p => p.id === o.personId)?.fullName)
          .filter(Boolean);
        ownersLabelByProperty.set(property.id, names.join(", ") || "—");
      }
    }

    const properties: PropertyTaxRow[] = data.properties.map(property => {
      const marketValue = toNumberOrNull(property.marketValue) ?? 0;
      const uf = property.uf?.trim() || patriarchUf;
      const itcmdInd = computePropertyIndividualItcmd({ marketValue, uf }, patriarchUf);
      return {
        propertyId: property.id,
        description: property.description,
        ownerName: ownersLabelByProperty.get(property.id) ?? "—",
        marketValue,
        isRental: property.utility === RENTAL_UTILITY,
        itbiRate: toNumberOrNull(property.itbiRate),
        hasLaudemio: Boolean(property.hasLaudemio),
        laudemioRate: toNumberOrNull(property.laudemioRate),
        emolumentsValue: toNumberOrNull(property.emolumentsValue) ?? 0,
        irGcapValue: toNumberOrNull(property.irGcapValue) ?? 0,
        rentValue: toNumberOrNull(property.rentValue) ?? 0,
        uf,
        itcmdTax: itcmdInd.tax,
        itcmdRate: itcmdInd.rate,
        ...computePropertyTaxMetrics(property, { ibsCbsTriggered }),
      };
    });

    // Filtra imóveis PF para cálculo do ITCMD (imóveis de empresa entram na mobileBase)
    const pfProperties = properties.filter(
      p => !companyOwnersByProperty.has(p.propertyId)
    );

    const propertyInputs = pfProperties.map(p => ({
      id: p.propertyId,
      description: p.description,
      marketValue: p.marketValue,
      uf: p.uf,
    }));

    const mobileBase = patriarch.companies + patriarch.otherAssets;
    const multiStateItcmd = computeMultiStateSuccessionTax(
      propertyInputs,
      mobileBase,
      patriarchUf
    );

    // Linhas de empresa titular de imóvel para a tabela comparativa
    const uniqueCompanyOwnerIds = new Set(companyOwnersByProperty.values());
    const companyRows: CompanyTaxRow[] = Array.from(uniqueCompanyOwnerIds).map(companyId => {
      const company = data.companies.find(c => c.id === companyId);
      const ownedProperties = data.properties.filter(
        p => companyOwnersByProperty.get(p.id) === companyId
      );
      const totalRentalRevenue = ownedProperties.reduce(
        (sum, p) => sum + (toNumberOrNull(p.rentValue) ?? 0),
        0
      );
      const shareholders = data.shares
        .filter(s => s.companyId === companyId)
        .map(s => data.people.find(p => p.id === s.personId)?.fullName)
        .filter(Boolean);

      return {
        companyId,
        legalName: company?.legalName ?? "Sociedade",
        ownersLabel: shareholders.join(", ") || "Sócios da sociedade",
        marketValue: companyMarketValues.get(companyId) ?? 0,
        totalRentalRevenue,
        propertyCount: ownedProperties.length,
      };
    });

    const comparisonRows: ComparisonRow[] = [
      ...pfProperties.map(p => ({ kind: "property" as const, data: p })),
      ...companyRows.map(c => ({ kind: "company" as const, data: c })),
    ];

    return {
      patriarch,
      patriarchNames: data.people.filter(isPatriarch).map(p => p.fullName),
      members: computeMembersWealth(data),
      properties,
      comparisonRows,
      ownerTotals: computePropertyOwnerTotals(data),
      portfolio,
      ibsCbsTriggered,
      patriarchUf,
      multiStateItcmd,
    };
  }, [query.data]);

  return { view, isLoading: query.isLoading, isError: query.isError };
}
