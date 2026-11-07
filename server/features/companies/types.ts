import type { InferSelectModel } from "drizzle-orm";
import {
  companies,
  companyDetails,
  companyStakeholders,
} from "../../../drizzle/schema";

export type CompanyRow = InferSelectModel<typeof companies>;

export type CompanyDetailsRow = InferSelectModel<typeof companyDetails>;

export type CompanyStakeholderRow = InferSelectModel<typeof companyStakeholders>;

export type CompanyWithDetailsRow = CompanyRow & {
  details: CompanyDetailsRow | null;
  propertyCount: number;
  propertyValue: number;
};

export type CompanyStakeholderWithName = CompanyStakeholderRow & {
  displayName: string | null;
};

export type CompanyListItem = CompanyRow & {
  taxRegime: CompanyDetailsRow["taxRegime"] | null;
  capitalSocial: CompanyDetailsRow["capitalSocial"] | null;
  shareQuantity: CompanyDetailsRow["shareQuantity"] | null;
  equity: CompanyDetailsRow["equity"] | null;
  cashAndEquivalents: CompanyDetailsRow["cashAndEquivalents"] | null;
  inventory: CompanyDetailsRow["inventory"] | null;
  accountsReceivable: CompanyDetailsRow["accountsReceivable"] | null;
  investments: CompanyDetailsRow["investments"] | null;
  fixedAssets: CompanyDetailsRow["fixedAssets"] | null;
  retainedEarnings: CompanyDetailsRow["retainedEarnings"] | null;
  taxLiabilities: CompanyDetailsRow["taxLiabilities"] | null;
  laborLiabilities: CompanyDetailsRow["laborLiabilities"] | null;
  financing: CompanyDetailsRow["financing"] | null;
  notes: CompanyDetailsRow["notes"] | null;
  propertyCount: number;
  propertyValue: number;
};