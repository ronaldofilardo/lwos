import { parseDateBRToIso, parseNumeroPtBR, parsePercentual } from "@shared/validation";
import type { PropertyFormValues } from "./propertyFormValues";

const MONEY_FIELDS = (values: PropertyFormValues) =>
  [
    ["Valor IRPF/Balanço", values.declaredValue],
    ["Valor de mercado", values.marketValue],
    ["Valor venal", values.venalValue],
    ["IR sobre GCAP", values.irGcapValue],
    ["Emolumentos", values.emolumentsValue],
    ["Valor de locação", values.rentValue],
  ] as const;

function validateCoreFields(values: PropertyFormValues): string | null {
  if (values.description.trim().length < 3) return "Descrição mínima de 3 caracteres.";
  if (values.propertyCity.trim().length < 2) return "Informe a cidade do imóvel.";
  if (!values.hasRegistration && values.noRegistrationReason.trim().length < 3) {
    return "Sem matrícula: informe o documento alternativo e a justificativa.";
  }
  if (values.registryOfficeNumber) {
    const office = Number(values.registryOfficeNumber);
    if (!Number.isInteger(office) || office < 1 || office > 55) {
      return "Número do cartório deve ser inteiro entre 1 e 55.";
    }
  }
  if (values.acquisitionDate.trim() && parseDateBRToIso(values.acquisitionDate) === null) {
    return "Data da aquisição inválida (use dd/mm/aaaa).";
  }
  return null;
}

function validateFinancialFields(values: PropertyFormValues): string | null {
  for (const [label, raw] of MONEY_FIELDS(values)) {
    if (raw.trim()) {
      const parsed = parseNumeroPtBR(raw);
      if (parsed === null || parsed < 0) return `${label} inválido.`;
    }
  }
  if (values.itbiRate.trim() && parsePercentual(values.itbiRate) === null) {
    return "ITBI deve estar entre 0 e 100.";
  }
  if (values.hasLaudemio) {
    const parsed = parsePercentual(values.laudemioRate);
    if (parsed === null || parsed <= 0) return "Laudêmio confirmado exige alíquota maior que zero.";
  }
  if (
    values.utility === "LOCACAO_ARRENDAMENTO" &&
    (!values.rentValue.trim() || (parseNumeroPtBR(values.rentValue) ?? 0) <= 0)
  ) {
    return "Locação/Arrendamento exige valor de locação maior que zero.";
  }
  return null;
}

export function validatePropertyValues(values: PropertyFormValues): string | null {
  return validateCoreFields(values) ?? validateFinancialFields(values);
}
