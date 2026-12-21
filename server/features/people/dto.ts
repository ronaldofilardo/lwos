import type { Vinculo, CivilStatus, MaritalRegime, Uf } from "./person-types";
export type {
  CreatePersonInput, UpdatePersonInput, RemovePersonInput, SetPrimaryContactInput, PrimaryContactOutput,
} from "./dto-inputs";

export interface PersonDTO {
  id: string; familyId: string; fullName: string; email: string | null; taxId: string | null;
  birthDate: string | null; civilStatus: CivilStatus; maritalRegime: MaritalRegime;
  exSpouseNote: string | null; vinculo: Vinculo | null; parentPersonId: string | null;
  spouseName: string | null; isPrimaryContact: boolean; isDependent: boolean; phone: string | null;
  addressSameAsPrimary: boolean; cep: string | null; street: string | null; number: string | null;
  complement: string | null; district: string | null; city: string | null; uf: Uf | null;
  createdAt: Date; updatedAt: Date;
}

export type PersonListDTO = PersonDTO;