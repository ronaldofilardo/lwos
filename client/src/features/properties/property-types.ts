export type Property = {
  id: string;
  description: string;
  propertyCity: string;
  uf?: string | null;
  cep?: string | null;
  kind?: string | null;
  utility?: string | null;
  hasLaudemio?: boolean | null;
  laudemioRate?: string | null;
  notes?: string | null;
  hasRegistration?: boolean;
  registrationNumber: string | null;
  alternativeDocType?: string | null;
  noRegistrationReason?: string | null;
  irpfBalanceValue?: string | null;
  marketValue?: string | null;
  venalValue?: string | null;
  acquisitionDate?: string | null;
  encumbranceType?: string | null;
  encumbranceNote?: string | null;
};

