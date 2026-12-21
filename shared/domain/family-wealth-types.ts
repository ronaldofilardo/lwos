import type { EstimatedValueInput } from "./company-valuation";

export type WealthNum = number | string | null | undefined;

export type WealthPerson = {
  id: string;
  fullName: string;
  vinculo?: string | null;
  isPrimaryContact?: boolean | null;
};

export type WealthOwnership = {
  propertyId?: string | null;
  personId?: string | null;
  companyId?: string | null;
  ownershipPercentage: WealthNum;
};

export type WealthProperty = {
  id: string;
  description?: string | null;
  marketValue?: WealthNum;
  irpfBalanceValue?: WealthNum;
  rentValue?: WealthNum;
  utility?: string | null;
  itbiRate?: WealthNum;
  emolumentsValue?: WealthNum;
  hasLaudemio?: boolean | null;
  laudemioRate?: WealthNum;
};

export type WealthCompany = EstimatedValueInput & {
  id: string;
  legalName: string;
  propertyValue?: WealthNum;
  capitalSocial?: WealthNum;
  equity?: WealthNum;
  shareQuantity?: WealthNum;
};

export type WealthCompanyShare = {
  companyId: string;
  personId?: string | null;
  percentage: WealthNum;
};

export type WealthAsset = {
  ownerPersonId: string;
  declaredValue: WealthNum;
};

export type WealthInput = {
  people: WealthPerson[];
  properties: WealthProperty[];
  owners: WealthOwnership[];
  companies: WealthCompany[];
  shares: WealthCompanyShare[];
  assets: WealthAsset[];
};

export type WealthBreakdown = {
  properties: number;
  companies: number;
  otherAssets: number;
  total: number;
};

export type MemberWealthRow = WealthBreakdown & {
  personId: string;
  personName: string;
};

export type OwnerTotalsRow = {
  personId: string;
  personName: string;
  irpfValue: number;
  marketValue: number;
  monthlyRent: number;
  integralizationCost: number;
};
