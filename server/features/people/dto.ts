import type { PersonRow } from "./types";
import type { Vinculo, CivilStatus, MaritalRegime, Uf } from "./person-types";

export interface PersonDTO {
  id: string;
  familyId: string;
  fullName: string;
  email: string | null;
  taxId: string | null;
  birthDate: string | null;
  civilStatus: CivilStatus;
  maritalRegime: MaritalRegime;
  exSpouseNote: string | null;
  vinculo: Vinculo | null;
  parentPersonId: string | null;
  spouseName: string | null;
  isPrimaryContact: boolean;
  isDependent: boolean;
  phone: string | null;
  addressSameAsPrimary: boolean;
  cep: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  uf: Uf | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface PersonListDTO {
  id: string;
  familyId: string;
  fullName: string;
  email: string | null;
  taxId: string | null;
  birthDate: string | null;
  civilStatus: CivilStatus;
  maritalRegime: MaritalRegime;
  exSpouseNote: string | null;
  vinculo: Vinculo | null;
  parentPersonId: string | null;
  spouseName: string | null;
  isPrimaryContact: boolean;
  isDependent: boolean;
  phone: string | null;
  addressSameAsPrimary: boolean;
  cep: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  uf: Uf | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePersonInput {
  familyId: string;
  fullName: string;
  email?: string;
  taxId: string;
  birthDate: string;
  phone?: string;
  vinculo: Vinculo;
  parentPersonId?: string;
  spouseName?: string;
  civilStatus?: CivilStatus;
  maritalRegime?: MaritalRegime;
  exSpouseNote?: string;
  isPrimaryContact?: boolean;
  isDependent?: boolean;
  addressSameAsPrimary?: boolean;
  cep?: string;
  street?: string;
  number?: string;
  complement?: string;
  district?: string;
  city?: string;
  uf?: Uf;
}

export interface UpdatePersonInput {
  personId: string;
  familyId: string;
  fullName?: string;
  email?: string | null;
  taxId?: string | null;
  birthDate?: string | null;
  phone?: string | null;
  spouseName?: string | null;
  civilStatus?: CivilStatus;
  maritalRegime?: MaritalRegime;
  exSpouseNote?: string | null;
  isDependent?: boolean;
  addressSameAsPrimary?: boolean;
  cep?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  district?: string | null;
  city?: string | null;
  uf?: Uf | null;
}

export interface RemovePersonInput {
  familyId: string;
  personId: string;
}

export interface SetPrimaryContactInput {
  familyId: string;
  personId: string;
}

export interface PrimaryContactOutput {
  migratedFiles: number;
}