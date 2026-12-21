import {
  computeEstimatedValue,
  toNumberOrNull,
  type EstimatedValueInput,
} from "./company-valuation";

export type PortfolioWealthInput = {
  properties: { marketValue?: number | string | null }[];
  companyDetails: EstimatedValueInput[];
  otherAssets: { declaredValue?: number | string | null }[];
};

export type PortfolioWealth = {
  properties: number;
  companies: number;
  otherAssets: number;
  total: number;
};

const round2 = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

/**
 * Soma patrimonial do portfólio ativo sem dupla contagem: imóveis entram uma
 * única vez via `properties.marketValue` e sociedades apenas pelo balanço
 * apurado (`computeEstimatedValue`, que exclui imóveis).
 */
export function computePortfolioWealth(
  input: PortfolioWealthInput
): PortfolioWealth {
  const propertiesTotal = input.properties.reduce(
    (acc, property) => acc + (toNumberOrNull(property.marketValue) ?? 0),
    0
  );
  const companiesTotal = input.companyDetails.reduce(
    (acc, detailsRow) => acc + (computeEstimatedValue(detailsRow) ?? 0),
    0
  );
  const otherAssetsTotal = input.otherAssets.reduce(
    (acc, asset) => acc + (toNumberOrNull(asset.declaredValue) ?? 0),
    0
  );

  return {
    properties: round2(propertiesTotal),
    companies: round2(companiesTotal),
    otherAssets: round2(otherAssetsTotal),
    total: round2(propertiesTotal + companiesTotal + otherAssetsTotal),
  };
}
