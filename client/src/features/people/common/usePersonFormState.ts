import { useEffect, useMemo, useState } from "react";
import { mascaraCpf, type Uf } from "@shared/validation";
import { parentVinculoOptions, type CivilStatus, type MaritalRegime, type Vinculo } from "@/features/families/types";
import type { PersonFormSubmit, PersonSummary } from "./personFormTypes";
import { evaluatePersonForm, type RawPersonForm } from "./personFormValidation";

function buildIdentityDefaults(initial: Partial<PersonFormSubmit> | undefined, defaultVinculo: Vinculo, titular?: PersonSummary) {
  const spouseDefault = defaultVinculo === "CONJUGE" ? titular?.spouseName?.trim() ?? "" : "";
  const safe = initial ?? {};
  return {
    vinculo: defaultVinculo, parentPersonId: safe.parentPersonId ?? "",
    name: safe.fullName ?? spouseDefault, email: safe.email ?? "",
    taxId: mascaraCpf(safe.taxId ?? ""), birthDate: safe.birthDate ?? "",
    phone: safe.phone ?? "", note: safe.exSpouseNote ?? "",
  };
}

function buildCivilDefaults(initial: Partial<PersonFormSubmit> | undefined) {
  return {
    civilStatus: initial?.civilStatus ?? "SOLTEIRO", maritalRegime: initial?.maritalRegime ?? "CPB",
    spouseName: initial?.spouseName ?? "", spouseCpf: mascaraCpf(initial?.spouseCpf ?? ""),
    isDependent: initial?.isDependent ?? false, addressSameAsPrimary: initial?.addressSameAsPrimary ?? false,
  };
}

function buildAddressDefaults(initial: Partial<PersonFormSubmit> | undefined) {
  return {
    cep: initial?.cep ?? "", street: initial?.street ?? "", number: initial?.number ?? "",
    complement: initial?.complement ?? "", district: initial?.district ?? "",
    city: initial?.city ?? "", uf: (initial?.uf ?? "") as Uf | "",
  };
}

function buildInitialPersonForm(initial: Partial<PersonFormSubmit> | undefined, defaultVinculo: Vinculo, titular?: PersonSummary): RawPersonForm {
  return {
    ...buildIdentityDefaults(initial, defaultVinculo, titular),
    ...buildCivilDefaults(initial),
    ...buildAddressDefaults(initial),
  };
}

export function usePersonFormState({ initial, people = [] }: {
  initial?: Partial<PersonFormSubmit>; people?: PersonSummary[];
}) {
  const titular = useMemo(() => people.find(person => person.isPrimaryContact || person.vinculo === "TITULAR"), [people]);
  const hasConjuge = useMemo(() => people.some(person => person.vinculo === "CONJUGE"), [people]);
  const defaultVinculo: Vinculo = useMemo(() => initial?.vinculo ?? (!titular ? "TITULAR" : hasConjuge ? "FILHO" : "CONJUGE"), [initial?.vinculo, titular, hasConjuge]);

  const [raw, setRaw] = useState<RawPersonForm>(() => buildInitialPersonForm(initial, defaultVinculo, titular));
  const patchField = <K extends keyof RawPersonForm>(key: K, value: RawPersonForm[K]) => setRaw(prev => ({ ...prev, [key]: value }));

  useEffect(() => { if (!initial?.vinculo) setRaw(prev => ({ ...prev, vinculo: defaultVinculo })); }, [defaultVinculo, initial?.vinculo]);
  useEffect(() => {
    if (raw.vinculo === "CONJUGE" && titular?.spouseName && !raw.name.trim()) patchField("name", titular.spouseName.trim());
  }, [raw.vinculo, raw.name, titular?.spouseName]);

  const parentOptions = useMemo(() => {
    const currentVinculo = raw.vinculo;
    if (currentVinculo !== "NETO" && currentVinculo !== "BISNETO") return [];
    const expectedParent = parentVinculoOptions[currentVinculo];
    return people.filter(person => person.vinculo === expectedParent);
  }, [people, raw.vinculo]);

  const derived = evaluatePersonForm(raw, titular, parentOptions);
  const setVinculo = (nextVinculo: Vinculo) => setRaw(prev => ({
    ...prev, vinculo: nextVinculo, parentPersonId: "",
    name: nextVinculo === "CONJUGE" && titular?.spouseName ? titular.spouseName.trim() : prev.name,
  }));

  return {
    ...raw, ...derived, parentOptions, setVinculo,
    setParentPersonId: (val: string) => patchField("parentPersonId", val),
    setName: (val: string) => patchField("name", val), setEmail: (val: string) => patchField("email", val),
    setTaxId: (val: string) => patchField("taxId", val), setBirthDate: (val: string) => patchField("birthDate", val),
    setPhone: (val: string) => patchField("phone", val), setNote: (val: string) => patchField("note", val),
    setCivilStatus: (val: CivilStatus) => patchField("civilStatus", val),
    setMaritalRegime: (val: MaritalRegime) => patchField("maritalRegime", val),
    setSpouseName: (val: string) => patchField("spouseName", val), setSpouseCpf: (val: string) => patchField("spouseCpf", val),
    setIsDependent: (val: boolean) => patchField("isDependent", val),
    setAddressSameAsPrimary: (val: boolean) => patchField("addressSameAsPrimary", val),
    setCep: (val: string) => patchField("cep", val), setStreet: (val: string) => patchField("street", val),
    setNumber: (val: string) => patchField("number", val), setComplement: (val: string) => patchField("complement", val),
    setDistrict: (val: string) => patchField("district", val), setCity: (val: string) => patchField("city", val),
    setUf: (val: Uf | "") => patchField("uf", val),
    reset: () => setRaw(buildInitialPersonForm(undefined, defaultVinculo, titular)),
  };
}

export type PersonFormState = ReturnType<typeof usePersonFormState>;
