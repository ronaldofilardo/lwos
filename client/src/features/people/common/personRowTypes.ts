import type { Vinculo } from "@/features/families/types";

export type PersonRow = {
  id: string;
  fullName: string;
  vinculo: Vinculo | null;
  civilStatus: string;
  maritalRegime: string;
  taxId: string | null;
  email: string | null;
  phone: string | null;
  birthDate: string | null;
  spouseName: string | null;
  spouseCpf?: string | null;
  parentPersonId: string | null;
  exSpouseNote: string | null;
  isPrimaryContact: boolean;
  isDependent: boolean;
  addressSameAsPrimary: boolean;
  cep: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  uf: string | null;
};
