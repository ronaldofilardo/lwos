import { round2 } from "../validation/dinheiro";
import { toNumberOrNull } from "./company-valuation";

export type TaxNum = number | string | null | undefined;
export const SALE_IRPJ_CSLL_RATE = 0.0673;
export const RENTAL_PJ_IRPJ_CSLL_RATE = 0.1133;
export const IBS_CBS_RENTAL_RATE = 0.084;
export const IBS_CBS_MIN_REVENUE_MANY_PROPERTIES = 240_000;
export const IBS_CBS_MIN_REVENUE_SINGLE_PROPERTY = 288_000;
export const IBS_CBS_RENTED_PROPERTIES_THRESHOLD = 3;
export const RENTAL_UTILITY = "LOCACAO_ARRENDAMENTO";

export type SaleRecommendation = "PENDENTE" | "VENDER_PF" | "VENDER_PJ";
export const saleRecommendationLabels: Record<SaleRecommendation, string> = {
  PENDENTE: "Pendente",
  VENDER_PF: "Vender PF",
  VENDER_PJ: "Vender PJ",
};

export const taxNum = (value: TaxNum) => toNumberOrNull(value) ?? 0;
const percentOf = (base: number, rate: TaxNum) => (base * taxNum(rate)) / 100;

export function computeItbi(marketValue: TaxNum, itbiRate: TaxNum): number {
  return round2(percentOf(taxNum(marketValue), itbiRate));
}

export function computeLaudemio(marketValue: TaxNum, hasLaudemio: boolean | null | undefined, laudemioRate: TaxNum): number {
  return hasLaudemio ? round2(percentOf(taxNum(marketValue), laudemioRate)) : 0;
}

export type IntegralizationInput = {
  marketValue?: TaxNum; itbiRate?: TaxNum; emolumentsValue?: TaxNum;
  hasLaudemio?: boolean | null; laudemioRate?: TaxNum;
};

export function computeIntegralizationCost(input: IntegralizationInput): number {
  const itbi = computeItbi(input.marketValue, input.itbiRate);
  const emoluments = round2(taxNum(input.emolumentsValue));
  const laudemio = computeLaudemio(input.marketValue, input.hasLaudemio, input.laudemioRate);
  return round2(itbi + emoluments + laudemio);
}

export function computeSaleIrpjCsll(marketValue: TaxNum): number {
  return round2(taxNum(marketValue) * SALE_IRPJ_CSLL_RATE);
}

export function computeSaleIrDifference(saleIrpjCsll: TaxNum, irGcapValue: TaxNum): number {
  return round2(taxNum(saleIrpjCsll) - taxNum(irGcapValue));
}

export function resolveSaleRecommendation(input: {
  marketValue?: TaxNum; irGcapValue?: TaxNum; difference?: TaxNum;
}): SaleRecommendation {
  const difference = round2(taxNum(input.difference));
  if (taxNum(input.marketValue) === 0 || taxNum(input.irGcapValue) === 0 || difference === 0) return "PENDENTE";
  return difference > 0 ? "VENDER_PF" : "VENDER_PJ";
}

export function computeMonthlyIrpf(rentValue: TaxNum): number {
  const rent = taxNum(rentValue);
  if (rent <= 2428.8) return 0;
  if (rent <= 2826.65) return round2(rent * 0.075 - 182.16);
  if (rent <= 3751.05) return round2(rent * 0.15 - 394.16);
  if (rent <= 4664.68) return round2(rent * 0.225 - 675.49);
  return round2(rent * 0.275 - 908.73);
}
