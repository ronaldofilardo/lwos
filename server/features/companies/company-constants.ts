export const companyJurisdictionValues = [
  "BVI",
  "BAHAMAS",
  "DELAWARE",
  "ILHAS_MARSHALL",
  "CAYMAN",
  "UK",
  "PANAMA",
] as const;

export type CompanyJurisdiction = (typeof companyJurisdictionValues)[number];

export const companyJurisdictionLabels: Record<CompanyJurisdiction, string> = {
  BVI: "BVI",
  BAHAMAS: "Bahamas",
  DELAWARE: "Delaware",
  ILHAS_MARSHALL: "Ilhas Marshall",
  CAYMAN: "Cayman",
  UK: "UK",
  PANAMA: "Panamá",
};

export const societaryTypeValues = ["LTDA", "SA", "SCP"] as const;

export type SocietaryType = (typeof societaryTypeValues)[number];

export const societaryTypeLabels: Record<SocietaryType, string> = {
  LTDA: "Ltda",
  SA: "S.A.",
  SCP: "Sociedade em Conta de Participação",
};

export const taxRegimeValues = [
  "SIMPLES_NACIONAL",
  "LUCRO_PRESUMIDO",
  "LUCRO_REAL",
] as const;

export type TaxRegime = (typeof taxRegimeValues)[number];

export const taxRegimeLabels: Record<TaxRegime, string> = {
  SIMPLES_NACIONAL: "Simples Nacional",
  LUCRO_PRESUMIDO: "Lucro Presumido",
  LUCRO_REAL: "Lucro Real",
};

export const ufValues = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;

export type Uf = (typeof ufValues)[number];