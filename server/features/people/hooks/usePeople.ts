import {
  addPersonRecord,
  updatePersonRecord,
  removePersonRecord,
  getPersonRecord,
  listPeopleByFamily,
  getPrimaryContact,
  setPrimaryContact,
} from "../_internals/person-repository";
import type {
  PersonDTO,
  PersonListDTO,
  CreatePersonInput,
  UpdatePersonInput,
  RemovePersonInput,
  SetPrimaryContactInput,
  PrimaryContactOutput,
} from "../dto";
import type { PersonRow } from "../types";

function mapPersonRowToDTO(row: PersonRow): PersonDTO {
  return {
    id: row.id,
    familyId: row.familyId,
    fullName: row.fullName,
    email: row.email,
    taxId: row.taxId,
    birthDate: row.birthDate,
    civilStatus: row.civilStatus as PersonDTO["civilStatus"],
    maritalRegime: row.maritalRegime as PersonDTO["maritalRegime"],
    exSpouseNote: row.exSpouseNote,
    vinculo: row.vinculo as PersonDTO["vinculo"],
    parentPersonId: row.parentPersonId,
    spouseName: row.spouseName,
    isPrimaryContact: row.isPrimaryContact,
    isDependent: row.isDependent,
    phone: row.phone,
    addressSameAsPrimary: row.addressSameAsPrimary,
    cep: row.cep,
    street: row.street,
    number: row.number,
    complement: row.complement,
    district: row.district,
    city: row.city,
    uf: row.uf as PersonDTO["uf"],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapPersonRowToListDTO(row: PersonRow): PersonListDTO {
  return {
    id: row.id,
    familyId: row.familyId,
    fullName: row.fullName,
    email: row.email,
    taxId: row.taxId,
    birthDate: row.birthDate,
    civilStatus: row.civilStatus as PersonListDTO["civilStatus"],
    maritalRegime: row.maritalRegime as PersonListDTO["maritalRegime"],
    exSpouseNote: row.exSpouseNote,
    vinculo: row.vinculo as PersonListDTO["vinculo"],
    parentPersonId: row.parentPersonId,
    spouseName: row.spouseName,
    isPrimaryContact: row.isPrimaryContact,
    isDependent: row.isDependent,
    phone: row.phone,
    addressSameAsPrimary: row.addressSameAsPrimary,
    cep: row.cep,
    street: row.street,
    number: row.number,
    complement: row.complement,
    district: row.district,
    city: row.city,
    uf: row.uf as PersonListDTO["uf"],
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function buscarPessoaPorId(personId: string): Promise<PersonDTO | null> {
  const person = await getPersonRecord(personId);
  if (!person) return null;
  return mapPersonRowToDTO(person);
}

export async function listarPessoasDaFamilia(familyId: string): Promise<PersonListDTO[]> {
  const rows = await listPeopleByFamily(familyId);
  return rows.map(mapPersonRowToListDTO);
}

export async function criarPessoa(input: CreatePersonInput): Promise<{ personId: string }> {
  const personId = await addPersonRecord(input as any);
  return { personId };
}

export async function atualizarPessoa(input: UpdatePersonInput): Promise<{ personId: string; migratedFiles: number }> {
  return updatePersonRecord(input as any);
}

export async function removerPessoa(familyId: string, personId: string): Promise<{ archivedDocuments: number }> {
  return removePersonRecord(familyId, personId);
}

export async function obterContatoPrincipal(familyId: string): Promise<PersonDTO | null> {
  const person = await getPrimaryContact(familyId);
  if (!person) return null;
  return mapPersonRowToDTO(person);
}

export async function definirContatoPrincipal(input: SetPrimaryContactInput): Promise<PrimaryContactOutput> {
  return setPrimaryContact(input);
}