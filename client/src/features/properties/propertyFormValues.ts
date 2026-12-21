import { formatDateOnlyBR } from "@shared/validation/datas";
import type { PropertyFormValues } from "./propertyFormTypes";

export { emptyPropertyValues, type PropertyFormValues } from "./propertyFormTypes";

export function toPropertyFormValues(
  property: Record<string, unknown>
): PropertyFormValues {
  const str = (value: unknown) =>
    value === null || value === undefined ? "" : String(value);
  const num = (value: unknown) =>
    value === null || value === undefined || value === ""
      ? ""
      : Number(value).toLocaleString("pt-BR", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
  return {
    id: str(property.id) || undefined,
    description: str(property.description),
    kind: (str(property.kind) as PropertyFormValues["kind"]) || "",
    cep: str(property.cep),
    uf: str(property.uf),
    street: str(property.street),
    neighborhood: str(property.neighborhood),
    streetNumber: str(property.streetNumber),
    hasRegistration: property.hasRegistration !== false,
    registrationNumber: str(property.registrationNumber),
    alternativeDocType:
      (str(property.alternativeDocType) as PropertyFormValues["alternativeDocType"]) ||
      "ESCRITURA_PUBLICA",
    noRegistrationReason: str(property.noRegistrationReason),
    registryOfficeNumber: str(property.registryOfficeNumber),
    registryUf: str(property.registryUf),
    registryCity: str(property.registryCity),
    propertyCity: str(property.propertyCity),
    inscricaoImobiliaria: str(property.inscricaoImobiliaria),
    ccir: str(property.ccir),
    nirf: str(property.nirf),
    notes: str(property.notes),
    acquisitionDate: formatDateOnlyBR(str(property.acquisitionDate)),
    declaredValue: num(property.irpfBalanceValue),
    marketValue: num(property.marketValue),
    venalValue: num(property.venalValue),
    irGcapValue: num(property.irGcapValue),
    emolumentsValue: num(property.emolumentsValue),
    itbiRate: num(property.itbiRate),
    hasLaudemio: Boolean(property.hasLaudemio),
    laudemioRate: num(property.laudemioRate),
    utility: str(property.utility) || "PENDENTE",
    rentValue: num(property.rentValue),
    encumbranceType: str(property.encumbranceType) || "PENDENTE",
    encumbranceNote: str(property.encumbranceNote),
  };
}
