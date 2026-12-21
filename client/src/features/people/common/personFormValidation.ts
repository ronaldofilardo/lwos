import {
  idadeDecimal, idadeEmAnosCompletos, isCpfValido,
  isNascimentoValido, isTelefoneValido, normalizarCpf, type Uf,
} from "@shared/validation";
import { isMarriedStatus, type CivilStatus, type MaritalRegime, type Vinculo } from "@/features/families/types";
import type { PersonFormSubmit, PersonSummary } from "./personFormTypes";

export type RawPersonForm = {
  vinculo: Vinculo; parentPersonId: string; name: string; email: string;
  taxId: string; birthDate: string; phone: string; note: string;
  civilStatus: CivilStatus; maritalRegime: MaritalRegime;
  spouseName: string; spouseCpf: string; isDependent: boolean;
  addressSameAsPrimary: boolean; cep: string; street: string;
  number: string; complement: string; district: string; city: string; uf: Uf | "";
};

function checkContactFlags(raw: RawPersonForm, isTitular: boolean) {
  const cpfDigits = normalizarCpf(raw.taxId);
  const cpfOk = isCpfValido(cpfDigits);
  const birthOk = !raw.birthDate || isNascimentoValido(raw.birthDate);
  const emailOk = !raw.email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.email);
  const phoneDigits = raw.phone.replace(/\D/g, "");
  const phoneOk = !phoneDigits || isTelefoneValido(phoneDigits);
  const titularOk = !isTitular || (raw.email.trim().length > 0 && emailOk && isTelefoneValido(phoneDigits));
  const addressOk = isTitular || raw.addressSameAsPrimary || (raw.city.trim().length > 0 && raw.uf.length > 0);
  return { cpfDigits, phoneDigits, cpfOk, birthOk, phoneOk, titularOk, addressOk };
}

function resolveCivilState(raw: RawPersonForm, titular: PersonSummary | undefined) {
  const showCivilStatus = raw.vinculo !== "CONJUGE";
  const menor = Boolean(raw.birthDate) && isNascimentoValido(raw.birthDate) && idadeEmAnosCompletos(raw.birthDate) < 18;
  const fallbackCivil = (titular?.civilStatus as CivilStatus) || "CASADO";
  const effectiveCivilStatus: CivilStatus = menor ? "SOLTEIRO" : showCivilStatus ? raw.civilStatus : fallbackCivil;
  const married = showCivilStatus && !menor && isMarriedStatus(effectiveCivilStatus);
  const regime = married ? raw.maritalRegime : raw.vinculo === "CONJUGE" ? ((titular?.maritalRegime as MaritalRegime) || "CPB") : undefined;
  return { showCivilStatus, menor, effectiveCivilStatus, married, fallbackCivil, regime };
}

function isParentTooClose(birthDate: string, parentOptions: PersonSummary[], parentPersonId: string) {
  const parentBirth = parentOptions.find(person => person.id === parentPersonId)?.birthDate;
  if (!parentBirth || !isNascimentoValido(parentBirth) || !isNascimentoValido(birthDate)) return false;
  return Math.abs(idadeDecimal(birthDate) - idadeDecimal(parentBirth)) < 12;
}

function isFormReady(
  raw: RawPersonForm,
  contact: ReturnType<typeof checkContactFlags>,
  civil: ReturnType<typeof resolveCivilState>,
  needsParent: boolean
) {
  const baseValid = raw.name.trim().length >= 3 && contact.cpfOk && contact.birthOk && contact.phoneOk;
  const contextValid = contact.titularOk && contact.addressOk && (!needsParent || Boolean(raw.parentPersonId));
  const civilValid = civil.menor || !civil.showCivilStatus || Boolean(civil.effectiveCivilStatus);
  const spouseValid = civil.menor || !civil.married || (Boolean(raw.maritalRegime) && raw.spouseName.trim().length > 0);
  return baseValid && contextValid && civilValid && spouseValid;
}

function buildPersonSubmitPayload(
  raw: RawPersonForm,
  contact: ReturnType<typeof checkContactFlags>,
  civil: ReturnType<typeof resolveCivilState>,
  needsParent: boolean,
  isTitular: boolean
): PersonFormSubmit {
  return {
    fullName: raw.name, email: raw.email, taxId: contact.cpfDigits, birthDate: raw.birthDate,
    phone: contact.phoneDigits, exSpouseNote: raw.note, vinculo: raw.vinculo,
    parentPersonId: needsParent ? raw.parentPersonId : undefined,
    spouseName: civil.married ? raw.spouseName : undefined,
    spouseCpf: civil.married ? normalizarCpf(raw.spouseCpf) || undefined : undefined,
    civilStatus: civil.showCivilStatus ? civil.effectiveCivilStatus : civil.fallbackCivil,
    maritalRegime: civil.regime, isDependent: isTitular ? undefined : raw.isDependent,
    addressSameAsPrimary: isTitular ? false : raw.addressSameAsPrimary,
    cep: raw.cep, street: raw.street, number: raw.number, complement: raw.complement,
    district: raw.district, city: raw.city, uf: raw.uf || undefined,
  };
}

export function evaluatePersonForm(raw: RawPersonForm, titular: PersonSummary | undefined, parentOptions: PersonSummary[]) {
  const needsParent = raw.vinculo === "NETO" || raw.vinculo === "BISNETO";
  const isTitular = raw.vinculo === "TITULAR";
  const contact = checkContactFlags(raw, isTitular);
  const civil = resolveCivilState(raw, titular);
  const parentTooClose = isParentTooClose(raw.birthDate, parentOptions, raw.parentPersonId);
  const canSubmit = isFormReady(raw, contact, civil, needsParent);
  const submitData = buildPersonSubmitPayload(raw, contact, civil, needsParent, isTitular);

  return {
    needsParent, isTitular, parentTooClose, canSubmit, submitData,
    showCivilStatus: civil.showCivilStatus, menor: civil.menor,
    effectiveCivilStatus: civil.effectiveCivilStatus, married: civil.married,
    cpfOk: contact.cpfOk, birthOk: contact.birthOk, phoneOk: contact.phoneOk,
  };
}
