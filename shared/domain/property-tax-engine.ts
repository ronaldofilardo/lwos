import { round2 } from "../validation/dinheiro";
import {
  IBS_CBS_MIN_REVENUE_MANY_PROPERTIES, IBS_CBS_MIN_REVENUE_SINGLE_PROPERTY,
  IBS_CBS_RENTAL_RATE, IBS_CBS_RENTED_PROPERTIES_THRESHOLD, RENTAL_PJ_IRPJ_CSLL_RATE,
  RENTAL_UTILITY, computeIntegralizationCost, computeItbi, computeLaudemio,
  computeMonthlyIrpf, computeSaleIrDifference, computeSaleIrpjCsll,
  resolveSaleRecommendation, taxNum, type IntegralizationInput, type SaleRecommendation, type TaxNum,
} from "./property-tax-formulas";

export {
  IBS_CBS_MIN_REVENUE_MANY_PROPERTIES, IBS_CBS_MIN_REVENUE_SINGLE_PROPERTY,
  IBS_CBS_RENTAL_RATE, IBS_CBS_RENTED_PROPERTIES_THRESHOLD, RENTAL_PJ_IRPJ_CSLL_RATE,
  RENTAL_UTILITY, SALE_IRPJ_CSLL_RATE, computeIntegralizationCost, computeItbi,
  computeLaudemio, computeMonthlyIrpf, computeSaleIrDifference, computeSaleIrpjCsll,
  resolveSaleRecommendation, saleRecommendationLabels,
  type IntegralizationInput, type SaleRecommendation,
} from "./property-tax-formulas";

export type RentalPortfolio = { rentedCount: number; annualRevenue: number };
export type PropertyTaxInput = IntegralizationInput & {
  irGcapValue?: TaxNum; utility?: string | null; rentValue?: TaxNum;
};
export type PropertyTaxMetrics = {
  itbi: number; laudemio: number; integralizationCost: number; saleIrpjCsll: number;
  saleIrDifference: number; adjustedSaleDifference: number; recommendation: SaleRecommendation;
  monthlyIrpf: number; monthlyIbsCbs: number; annualRentalPf: number;
  annualRentalPjIrpjCsll: number; annualRentalPjIbsCbs: number; annualRentalPj: number;
  annualRentalSaving: number; paybackYears: number;
};

export function computeRentalPortfolio(
  properties: { utility?: string | null; rentValue?: TaxNum }[]
): RentalPortfolio {
  const rented = properties.filter(property => property.utility === RENTAL_UTILITY);
  const monthlyRevenue = rented.reduce((total, property) => total + taxNum(property.rentValue), 0);
  return { rentedCount: rented.length, annualRevenue: round2(monthlyRevenue * 12) };
}

export function isIbsCbsTriggered(portfolio: RentalPortfolio): boolean {
  if (portfolio.annualRevenue > IBS_CBS_MIN_REVENUE_SINGLE_PROPERTY) return true;
  return (
    portfolio.rentedCount > IBS_CBS_RENTED_PROPERTIES_THRESHOLD &&
    portfolio.annualRevenue > IBS_CBS_MIN_REVENUE_MANY_PROPERTIES
  );
}

export function computePropertyTaxMetrics(
  property: PropertyTaxInput,
  options: { ibsCbsTriggered: boolean }
): PropertyTaxMetrics {
  const isRental = property.utility === RENTAL_UTILITY;
  const rent = isRental ? taxNum(property.rentValue) : 0;
  const itbi = computeItbi(property.marketValue, property.itbiRate);
  const laudemio = computeLaudemio(property.marketValue, property.hasLaudemio, property.laudemioRate);
  const integralizationCost = computeIntegralizationCost(property);
  const saleIrpjCsll = computeSaleIrpjCsll(property.marketValue);
  const saleIrDifference = computeSaleIrDifference(saleIrpjCsll, property.irGcapValue);
  const adjustedSaleDifference = round2(taxNum(saleIrpjCsll) + taxNum(integralizationCost) - taxNum(property.irGcapValue));
  const recommendation = resolveSaleRecommendation({
    marketValue: property.marketValue, irGcapValue: property.irGcapValue, difference: adjustedSaleDifference,
  });
  const monthlyIrpf = isRental ? computeMonthlyIrpf(rent) : 0;
  const monthlyIbsCbs = isRental && options.ibsCbsTriggered ? round2(rent * IBS_CBS_RENTAL_RATE) : 0;
  const annualRentalPf = round2((monthlyIrpf + monthlyIbsCbs) * 12);
  const annualRentalPjIrpjCsll = round2(rent * RENTAL_PJ_IRPJ_CSLL_RATE * 12);
  const annualRentalPjIbsCbs = round2(rent * IBS_CBS_RENTAL_RATE * 12);
  const annualRentalPj = round2(annualRentalPjIrpjCsll + annualRentalPjIbsCbs);
  const annualRentalSaving = round2(annualRentalPf - annualRentalPj);
  const paybackYears = annualRentalSaving > 0 ? round2(integralizationCost / annualRentalSaving) : 0;
  return {
    itbi, laudemio, integralizationCost, saleIrpjCsll, saleIrDifference, adjustedSaleDifference,
    recommendation, monthlyIrpf, monthlyIbsCbs, annualRentalPf, annualRentalPjIrpjCsll,
    annualRentalPjIbsCbs, annualRentalPj, annualRentalSaving, paybackYears,
  };
}
