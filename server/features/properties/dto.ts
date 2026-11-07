import type { PropertyRow, PropertyOwnerRow } from "./types";
import type {
  PropertyKind,
  PropertyUtility,
  EncumbranceType,
} from "./property-types";

export interface PropertyDTO {
  id: string;
  familyId: string;
  description: string;
  kind: PropertyKind | null;
  uf: string | null;
  cep: string | null;
  hasRegistration: boolean;
  registrationNumber: string | null;
  alternativeDocType: "ESCRITURA_PUBLICA" | "CONTRATO_COMPRA_VENDA" | null;
  noRegistrationReason: string | null;
  registryOfficeNumber: number | null;
  registryUf: string | null;
  registryCity: string | null;
  propertyCity: string;
  inscricaoImobiliaria: string | null;
  ccir: string | null;
  nirf: string | null,
  notes: string | null;
  acquisitionDate: string | null;
  declaredValue: number | null;
  marketValue: number | null;
  venalValue: number | null;
  irGcapValue: number | null;
  emolumentsValue: number | null;
  itbiRate: number | null;
  hasLaudemio: boolean;
  laudemioRate: number | null;
  utility: PropertyUtility;
  rentValue: number | null;
  encumbranceType: EncumbranceType;
  encumbranceNote: string | null;
  createdAt: Date;
  updatedAt: Date;
  owners: PropertyOwnerDTO[];
}

export interface PropertyOwnerDTO {
  id: string;
  propertyId: string;
  personId: string | null;
  companyId: string | null;
  ownershipPercentage: number;
  rightType: "PROPRIEDADE" | "USUFRUTO" | "NUA_PROPRIEDADE";
}

export interface PropertyListDTO {
  id: string;
  familyId: string;
  description: string;
  kind: PropertyKind | null;
  uf: string | null;
  cep: string | null;
  hasRegistration: boolean;
  registrationNumber: string | null;
  alternativeDocType: "ESCRITURA_PUBLICA" | "CONTRATO_COMPRA_VENDA" | null;
  noRegistrationReason: string | null;
  registryOfficeNumber: number | null;
  registryUf: string | null;
  registryCity: string | null;
  propertyCity: string;
  inscricaoImobiliaria: string | null;
  ccir: string | null;
  nirf: string | null;
  notes: string | null;
  acquisitionDate: string | null;
  declaredValue: number | null;
  marketValue: number | null;
  venalValue: number | null;
  irGcapValue: number | null;
  emolumentsValue: number | null;
  itbiRate: number | null;
  hasLaudemio: boolean;
  laudemioRate: number | null;
  utility: PropertyUtility;
  rentValue: number | null;
  encumbranceType: EncumbranceType;
  encumbranceNote: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreatePropertyInput {
  familyId: string;
  description: string;
  kind?: PropertyKind;
  uf?: string;
  cep?: string;
  hasRegistration?: boolean;
  registrationNumber?: string;
  alternativeDocType?: "ESCRITURA_PUBLICA" | "CONTRATO_COMPRA_VENDA";
  noRegistrationReason?: string;
  registryOfficeNumber?: number;
  registryUf?: string;
  registryCity?: string;
  propertyCity: string;
  inscricaoImobiliaria?: string;
  ccir?: string;
  nirf?: string;
  notes?: string;
  acquisitionDate?: string;
  declaredValue?: number;
  marketValue?: number;
  venalValue?: number;
  irGcapValue?: number;
  emolumentsValue?: number;
  itbiRate?: number;
  hasLaudemio?: boolean;
  laudemioRate?: number;
  utility?: PropertyUtility;
  rentValue?: number;
  encumbranceType?: EncumbranceType;
  encumbranceNote?: string;
}

export interface UpdatePropertyInput {
  propertyId: string;
  description?: string;
  kind?: PropertyKind | null;
  uf?: string | null;
  cep?: string | null;
  hasRegistration?: boolean;
  registrationNumber?: string | null;
  alternativeDocType?: "ESCRITURA_PUBLICA" | "CONTRATO_COMPRA_VENDA" | null;
  noRegistrationReason?: string | null;
  registryOfficeNumber?: number | null;
  registryUf?: string | null;
  registryCity?: string | null;
  propertyCity?: string;
  inscricaoImobiliaria?: string | null;
  ccir?: string | null;
  nirf?: string | null;
  notes?: string | null;
  acquisitionDate?: string | null;
  declaredValue?: number | null;
  marketValue?: number | null;
  venalValue?: number | null;
  irGcapValue?: number | null;
  emolumentsValue?: number | null;
  itbiRate?: number | null;
  hasLaudemio?: boolean;
  laudemioRate?: number | null;
  utility?: PropertyUtility;
  rentValue?: number | null;
  encumbranceType?: EncumbranceType;
  encumbranceNote?: string | null;
}

export interface RemovePropertyInput {
  familyId: string;
  propertyId: string;
}

export interface AddPropertyOwnerInput {
  propertyId: string;
  personId?: string;
  companyId?: string;
  ownershipPercentage: number;
  rightType: "PROPRIEDADE" | "USUFRUTO" | "NUA_PROPRIEDADE";
}

export interface UpdatePropertyOwnerInput {
  propertyId: string;
  ownerId: string;
  personId?: string | null;
  companyId?: string | null;
  ownershipPercentage?: number;
  rightType?: "PROPRIEDADE" | "USUFRUTO" | "NUA_PROPRIEDADE";
}

export interface RemovePropertyOwnerInput {
  propertyId: string;
  ownerId: string;
}