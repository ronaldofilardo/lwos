import type { CompanyRow, CompanyDetailsRow, CompanyStakeholderRow } from "./types";
import type { CompanyJurisdiction, SocietaryType, TaxRegime, Uf } from "./company-constants";

export interface CompanyDTO {
  id: string;
  familyId: string;
  legalName: string;
  taxNumber: string | null;
  isOffshore: boolean;
  createdAt: Date;
  updatedAt: Date;
  details: CompanyDetailsDTO | null;
  propertyCount: number;
  propertyValue: number;
  stakeholders: CompanyStakeholderDTO[];
  certidoes: CompanyCertidaoDTO[];
  perShare: CompanyPerShareDTO;
  people: CompanyPersonDTO[];
}

export interface CompanyDetailsDTO {
  nire: string | null;
  uf: Uf | null;
  sede: string | null;
  cep: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  societaryType: SocietaryType | null;
  taxRegime: TaxRegime | null;
  corporatePurpose: string | null;
  capitalSocial: number | null;
  shareQuantity: number | null;
  administrator1PersonId: string | null;
  administrator2PersonId: string | null;
  administrator1: string | null;
  administrator2: string | null;
  equity: number | null;
  cashAndEquivalents: number | null;
  inventory: number | null;
  accountsReceivable: number | null;
  investments: number | null;
  fixedAssets: number | null;
  retainedEarnings: number | null;
  taxLiabilities: number | null;
  laborLiabilities: number | null;
  financing: number | null;
  estimatedMarketValue: number | null;
  companyNumber: string | null;
  jurisdiction: CompanyJurisdiction | null;
  residentAgent: string | null;
  notes: string | null;
}

export interface CompanyStakeholderDTO {
  id: string;
  companyId: string;
  personId: string | null;
  externalName: string | null;
  externalCpf: string | null;
  percentage: number;
  displayName: string | null;
}

export interface CompanyCertidaoDTO {
  id: string;
  familyId: string;
  scope: string;
  subjectId: string;
  type: string;
  status: string;
  validUntil: Date | null;
  documentId: string | null;
}

export interface CompanyPerShareDTO {
  contabil: number | null;
  patrimonial: number | null;
  mercado: number | null;
}

export interface CompanyPersonDTO {
  id: string;
  fullName: string;
}

export interface CompanyListDTO {
  id: string;
  familyId: string;
  legalName: string;
  taxNumber: string | null;
  isOffshore: boolean;
  createdAt: Date;
  updatedAt: Date;
  taxRegime: TaxRegime | null;
  capitalSocial: number | null;
  shareQuantity: number | null;
  equity: number | null;
  cashAndEquivalents: number | null;
  inventory: number | null;
  accountsReceivable: number | null;
  investments: number | null;
  fixedAssets: number | null;
  retainedEarnings: number | null;
  taxLiabilities: number | null;
  laborLiabilities: number | null;
  financing: number | null;
  notes: string | null;
  propertyCount: number;
  propertyValue: number;
}

export interface CompanyCreateInput {
  familyId: string;
  legalName: string;
  taxNumber?: string;
  isOffshore?: boolean;
}

export interface CompanyRemoveInput {
  familyId: string;
  companyId: string;
}

export interface CompanyDetailsUpsertInput {
  companyId: string;
  fields: Partial<CompanyDetailsDTO>;
}

export interface StakeholderCreateInput {
  companyId: string;
  personId?: string;
  externalName?: string;
  externalCpf?: string;
  percentage: number;
}

export interface StakeholderUpdateInput {
  stakeholderId: string;
  companyId: string;
  personId?: string | null;
  externalName?: string | null;
  externalCpf?: string | null;
  percentage?: number;
}

export interface StakeholderDeleteInput {
  stakeholderId: string;
  companyId: string;
}

export interface CompanyLookupCnpjInput {
  cnpj: string;
}

export interface CompanyLookupCnpjOutput {
  legalName: string;
  uf: Uf | null;
  sede: string | null;
  cep: string | null;
  street: string | null;
  number: string | null;
  complement: string | null;
  district: string | null;
  city: string | null;
  societaryType: SocietaryType | null;
  taxRegime: TaxRegime | null;
  corporatePurpose: string | null;
  capitalSocial: number | null;
  administrator1: string | null;
  administrator2: string | null;
  stakeholders: Array<{
    name: string;
    cpf: string | null;
  }>;
} | null;