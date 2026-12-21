import { parseNumeroPtBR } from "@shared/validation/dinheiro";
import { computeEstimatedValue, computeMarketValue, computeUnitValues, type CompanyTotals } from "@shared/domain/company-valuation";
import {
  HOLDING_FORM_KEYS, companyJurisdictionValues, societaryTypeValues, taxRegimeValues, ufValues,
  type HoldingFormState,
} from "./holdingDetailsConstants";

export {
  companyJurisdictionLabels, companyJurisdictionValues, societaryTypeLabels, societaryTypeValues,
  taxRegimeLabels, taxRegimeValues, ufValues,
  type CompanyJurisdiction, type HoldingFormState, type SocietaryType, type TaxRegime, type Uf,
} from "./holdingDetailsConstants";

export function emptyHoldingForm(): HoldingFormState {
  return HOLDING_FORM_KEYS.reduce((form, key) => { form[key] = ""; return form; }, {} as HoldingFormState);
}

export function holdingFormFromDetails(details: Partial<Record<keyof HoldingFormState, string | number | null>> | null): HoldingFormState {
  const form = emptyHoldingForm();
  if (!details) return form;
  for (const key of HOLDING_FORM_KEYS) {
    const value = details[key];
    form[key] = value === undefined || value === null ? "" : String(value);
  }
  return form;
}

export function administratorLabel(international: boolean, index?: number): string {
  if (international) return index ? `${index}º Director` : "Directors";
  return index ? `${index}º Administrador/Diretor` : "Administrador/Diretor";
}

export function parseAmount(raw: string): number | null {
  const cleaned = raw.replace(/[^\d.,-]/g, "");
  return cleaned ? parseNumeroPtBR(cleaned) : null;
}

function asEnumOrNull<T extends string>(value: string, allowed: readonly T[]): T | null {
  return (allowed as readonly string[]).includes(value) ? (value as T) : null;
}

const textOrNull = (value: string) => value.trim() || null;

export function holdingFormToFields(form: HoldingFormState) {
  return {
    nire: textOrNull(form.nire), uf: asEnumOrNull(form.uf.trim().toUpperCase(), ufValues),
    sede: textOrNull(form.sede), cep: textOrNull(form.cep) ? form.cep.replace(/\D/g, "").slice(0, 8) : null,
    street: textOrNull(form.street), number: textOrNull(form.number), complement: textOrNull(form.complement),
    district: textOrNull(form.district), city: textOrNull(form.city),
    societaryType: asEnumOrNull(form.societaryType, societaryTypeValues),
    taxRegime: asEnumOrNull(form.taxRegime, taxRegimeValues),
    corporatePurpose: textOrNull(form.corporatePurpose), capitalSocial: parseAmount(form.capitalSocial),
    shareQuantity: parseAmount(form.shareQuantity),
    administrator1PersonId: textOrNull(form.administrator1PersonId),
    administrator2PersonId: textOrNull(form.administrator2PersonId),
    administrator1: textOrNull(form.administrator1), administrator2: textOrNull(form.administrator2),
    equity: parseAmount(form.equity), cashAndEquivalents: parseAmount(form.cashAndEquivalents),
    inventory: parseAmount(form.inventory), accountsReceivable: parseAmount(form.accountsReceivable),
    investments: parseAmount(form.investments), fixedAssets: parseAmount(form.fixedAssets),
    retainedEarnings: parseAmount(form.retainedEarnings), taxLiabilities: parseAmount(form.taxLiabilities),
    laborLiabilities: parseAmount(form.laborLiabilities), financing: parseAmount(form.financing),
    companyNumber: textOrNull(form.companyNumber),
    jurisdiction: asEnumOrNull(form.jurisdiction, companyJurisdictionValues),
    residentAgent: textOrNull(form.residentAgent), notes: textOrNull(form.notes),
  };
}

export function estimatedValueFromForm(form: HoldingFormState): number | null {
  return computeEstimatedValue({
    cashAndEquivalents: parseAmount(form.cashAndEquivalents), inventory: parseAmount(form.inventory),
    accountsReceivable: parseAmount(form.accountsReceivable), investments: parseAmount(form.investments),
    fixedAssets: parseAmount(form.fixedAssets), retainedEarnings: parseAmount(form.retainedEarnings),
    taxLiabilities: parseAmount(form.taxLiabilities), laborLiabilities: parseAmount(form.laborLiabilities),
    financing: parseAmount(form.financing),
  });
}

export function holdingTotalsFromForm(form: HoldingFormState, propertyValue?: number | null): CompanyTotals {
  return {
    capitalSocial: parseAmount(form.capitalSocial),
    equity: parseAmount(form.equity),
    estimatedValue: computeMarketValue(estimatedValueFromForm(form), propertyValue ?? null),
    shareQuantity: parseAmount(form.shareQuantity),
  };
}

export function computePerShare(form: HoldingFormState, propertyValue?: number | null) {
  return computeUnitValues(holdingTotalsFromForm(form, propertyValue));
}

export function formatAmount(value: number | null | undefined, international: boolean) {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  const formatted = value.toLocaleString(international ? "en-US" : "pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return `${international ? "$" : "R$"} ${formatted}`;
}
