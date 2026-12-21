import {
  parseDateBRToIso,
  parseNumeroPtBR,
  parsePercentual,
  type Uf,
} from "@shared/validation";
import { propertyUtilityValues, type EncumbranceType } from "./types";
import type { PropertyFormValues } from "./propertyFormValues";

export { validatePropertyValues } from "./propertyFormValidation";

export const inputClass = "h-9 text-xs";
export const selectClass =
  "h-9 w-full rounded-md border border-input bg-background px-2 text-xs";

const parseMoney = (value: string) => parseNumeroPtBR(value) ?? undefined;
const parseRate = (value: string) => parsePercentual(value) ?? undefined;
const trimmed = (value: string) => value.trim() || undefined;

export function buildPropertyPayload(values: PropertyFormValues, familyId: string) {
  return {
    familyId,
    description: values.description.trim(),
    kind: values.kind || undefined,
    cep: values.cep.replace(/\D/g, "").slice(0, 8) || undefined,
    uf: (values.uf || undefined) as Uf | undefined,
    hasRegistration: values.hasRegistration,
    registrationNumber: values.hasRegistration ? trimmed(values.registrationNumber) : undefined,
    alternativeDocType: !values.hasRegistration ? values.alternativeDocType : undefined,
    noRegistrationReason: !values.hasRegistration ? trimmed(values.noRegistrationReason) : undefined,
    registryOfficeNumber: values.registryOfficeNumber ? Number(values.registryOfficeNumber) : undefined,
    registryUf: (values.registryUf || undefined) as Uf | undefined,
    registryCity: trimmed(values.registryCity),
    propertyCity: values.propertyCity.trim(),
    inscricaoImobiliaria: values.kind === "URBANO" ? trimmed(values.inscricaoImobiliaria) : undefined,
    ccir: values.kind === "RURAL" ? trimmed(values.ccir) : undefined,
    nirf: values.kind === "RURAL" ? trimmed(values.nirf) : undefined,
    notes: trimmed(values.notes),
    acquisitionDate: parseDateBRToIso(values.acquisitionDate) ?? undefined,
    declaredValue: parseMoney(values.declaredValue),
    marketValue: parseMoney(values.marketValue),
    venalValue: parseMoney(values.venalValue),
    irGcapValue: parseMoney(values.irGcapValue),
    emolumentsValue: parseMoney(values.emolumentsValue),
    itbiRate: parseRate(values.itbiRate),
    hasLaudemio: values.hasLaudemio,
    laudemioRate: values.hasLaudemio ? parseRate(values.laudemioRate) : undefined,
    utility: values.utility as (typeof propertyUtilityValues)[number],
    rentValue: values.utility === "LOCACAO_ARRENDAMENTO" ? parseMoney(values.rentValue) : undefined,
    encumbranceType: values.encumbranceType as EncumbranceType,
    encumbranceNote: trimmed(values.encumbranceNote),
  };
}
