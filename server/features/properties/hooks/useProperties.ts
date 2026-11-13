import {
  createPropertyRecord,
  updatePropertyRecord,
  removePropertyRecord,
  listPropertyRecords,
  getPropertyRecord,
  addPropertyOwnerRecord,
  updatePropertyOwnerRecord,
  removePropertyOwnerRecord,
  listPropertyOwners,
} from "../_internals/property-repository";
import type {
  PropertyDTO,
  PropertyListDTO,
  PropertyOwnerDTO,
  CreatePropertyInput,
  UpdatePropertyInput,
  RemovePropertyInput,
  AddPropertyOwnerInput,
  UpdatePropertyOwnerInput,
  RemovePropertyOwnerInput,
} from "../dto";
import type { PropertyRow, PropertyOwnerRow } from "../types";

function mapPropertyRowToDTO(row: PropertyRow, owners: PropertyOwnerRow[]): PropertyDTO {
  return {
    id: row.id,
    familyId: row.familyId,
    description: row.description,
    kind: row.kind as PropertyDTO["kind"],
    uf: row.uf,
    cep: row.cep,
    hasRegistration: row.hasRegistration,
    registrationNumber: row.registrationNumber,
    alternativeDocType: row.alternativeDocType as PropertyDTO["alternativeDocType"],
    noRegistrationReason: row.noRegistrationReason,
    registryOfficeNumber: row.registryOfficeNumber,
    registryUf: row.registryUf,
    registryCity: row.registryCity,
    propertyCity: row.propertyCity,
    inscricaoImobiliaria: row.inscricaoImobiliaria,
    ccir: row.ccir,
    nirf: row.nirf,
    notes: row.notes,
    acquisitionDate: row.acquisitionDate,
    declaredValue: row.irpfBalanceValue ? Number(row.irpfBalanceValue) : null,
    marketValue: row.marketValue ? Number(row.marketValue) : null,
    venalValue: row.venalValue ? Number(row.venalValue) : null,
    irGcapValue: row.irGcapValue ? Number(row.irGcapValue) : null,
    emolumentsValue: row.emolumentsValue ? Number(row.emolumentsValue) : null,
    itbiRate: row.itbiRate ? Number(row.itbiRate) : null,
    hasLaudemio: row.hasLaudemio,
    laudemioRate: row.laudemioRate ? Number(row.laudemioRate) : null,
    utility: row.utility as PropertyDTO["utility"],
    rentValue: row.rentValue ? Number(row.rentValue) : null,
    encumbranceType: row.encumbranceType as PropertyDTO["encumbranceType"],
    encumbranceNote: row.encumbranceNote,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    owners: owners.map(mapOwnerRowToDTO),
  };
}

function mapPropertyRowToListDTO(row: PropertyRow): PropertyListDTO {
  return {
    id: row.id,
    familyId: row.familyId,
    description: row.description,
    kind: row.kind as PropertyListDTO["kind"],
    uf: row.uf,
    cep: row.cep,
    hasRegistration: row.hasRegistration,
    registrationNumber: row.registrationNumber,
    alternativeDocType: row.alternativeDocType as PropertyListDTO["alternativeDocType"],
    noRegistrationReason: row.noRegistrationReason,
    registryOfficeNumber: row.registryOfficeNumber,
    registryUf: row.registryUf,
    registryCity: row.registryCity,
    propertyCity: row.propertyCity,
    inscricaoImobiliaria: row.inscricaoImobiliaria,
    ccir: row.ccir,
    nirf: row.nirf,
    notes: row.notes,
    acquisitionDate: row.acquisitionDate,
    declaredValue: row.irpfBalanceValue ? Number(row.irpfBalanceValue) : null,
    marketValue: row.marketValue ? Number(row.marketValue) : null,
    venalValue: row.venalValue ? Number(row.venalValue) : null,
    irGcapValue: row.irGcapValue ? Number(row.irGcapValue) : null,
    emolumentsValue: row.emolumentsValue ? Number(row.emolumentsValue) : null,
    itbiRate: row.itbiRate ? Number(row.itbiRate) : null,
    hasLaudemio: row.hasLaudemio,
    laudemioRate: row.laudemioRate ? Number(row.laudemioRate) : null,
    utility: row.utility as PropertyListDTO["utility"],
    rentValue: row.rentValue ? Number(row.rentValue) : null,
    encumbranceType: row.encumbranceType as PropertyListDTO["encumbranceType"],
    encumbranceNote: row.encumbranceNote,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapOwnerRowToDTO(owner: PropertyOwnerRow): PropertyOwnerDTO {
  return {
    id: owner.id,
    propertyId: owner.propertyId,
    personId: owner.personId,
    companyId: owner.companyId,
    ownershipPercentage: Number(owner.ownershipPercentage),
    rightType: owner.rightType as PropertyOwnerDTO["rightType"],
  };
}

export async function buscarImovelPorId(propertyId: string): Promise<PropertyDTO | null> {
  const property = await getPropertyRecord(propertyId);
  if (!property) return null;
  const owners = await listPropertyOwners(propertyId);
  return mapPropertyRowToDTO(property, owners);
}

export async function listarImoveisDaFamilia(familyId: string): Promise<PropertyListDTO[]> {
  const rows = await listPropertyRecords(familyId);
  return rows.map(mapPropertyRowToListDTO);
}

export async function criarImovel(input: CreatePropertyInput): Promise<{ propertyId: string }> {
  const propertyId = await createPropertyRecord(input as any);
  return { propertyId };
}

export async function atualizarImovel(input: UpdatePropertyInput): Promise<{ propertyId: string }> {
  return updatePropertyRecord(input as any);
}

export async function removerImovel(familyId: string, propertyId: string): Promise<{ archivedDocuments: number }> {
  return removePropertyRecord(familyId, propertyId);
}

export async function adicionarTitularidade(input: AddPropertyOwnerInput): Promise<{ ownerId: string }> {
  const ownerId = await addPropertyOwnerRecord(input as any);
  return { ownerId };
}

export async function atualizarTitularidade(input: UpdatePropertyOwnerInput): Promise<{ success: boolean }> {
  await updatePropertyOwnerRecord(input as any);
  return { success: true };
}

export async function removerTitularidade(propertyId: string, ownerId: string): Promise<{ success: boolean }> {
  await removePropertyOwnerRecord({ propertyId, ownerId });
  return { success: true };
}

export async function listarTitularidades(propertyId: string): Promise<PropertyOwnerDTO[]> {
  const owners = await listPropertyOwners(propertyId);
  return owners.map(mapOwnerRowToDTO);
}