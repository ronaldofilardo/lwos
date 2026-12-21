import { round2 } from "../../../shared/validation/dinheiro";
import { eq } from "drizzle-orm";
import type { z } from "zod";
import { companyDetails } from "../../../drizzle/schema";
import {
  ESTIMATED_VALUE_ASSET_KEYS,
  ESTIMATED_VALUE_LIABILITY_KEYS,
  computeEstimatedValue,
} from "../../../shared/domain/company-valuation";
import { withAdvisoryLock } from "../../_shared/advisory-lock";
import { requireDatabase } from "../_shared/database";
import { createId } from "../_shared/ids";
import type { companyDetailsFieldsSchema } from "./company-details";

type CompanyDetailsFields = z.infer<typeof companyDetailsFieldsSchema>;

function detailValues(fields: CompanyDetailsFields) {
  const text = (value: string | null | undefined) => value ?? null;
  const amount = (value: number | null | undefined) =>
    value === undefined || value === null ? null : value.toFixed(2);
  return {
    nire: text(fields.nire), uf: fields.uf ?? null, sede: text(fields.sede),
    cep: text(fields.cep), street: text(fields.street), number: text(fields.number),
    complement: text(fields.complement), district: text(fields.district), city: text(fields.city),
    societaryType: fields.societaryType ?? null, taxRegime: fields.taxRegime ?? null,
    corporatePurpose: text(fields.corporatePurpose), capitalSocial: amount(fields.capitalSocial),
    shareQuantity: amount(fields.shareQuantity),
    administrator1PersonId: text(fields.administrator1PersonId),
    administrator2PersonId: text(fields.administrator2PersonId),
    administrator1: text(fields.administrator1), administrator2: text(fields.administrator2),
    equity: amount(fields.equity), cashAndEquivalents: amount(fields.cashAndEquivalents),
    inventory: amount(fields.inventory), accountsReceivable: amount(fields.accountsReceivable),
    investments: amount(fields.investments), fixedAssets: amount(fields.fixedAssets),
    retainedEarnings: amount(fields.retainedEarnings), taxLiabilities: amount(fields.taxLiabilities),
    laborLiabilities: amount(fields.laborLiabilities), financing: amount(fields.financing),
    estimatedMarketValue: amount(fields.estimatedMarketValue),
    companyNumber: text(fields.companyNumber), jurisdiction: fields.jurisdiction ?? null,
    residentAgent: text(fields.residentAgent), notes: text(fields.notes),
  };
}

export async function getCompanyDetailsRecord(companyId: string) {
  const db = await requireDatabase();
  const [result] = await db
    .select()
    .from(companyDetails)
    .where(eq(companyDetails.companyId, companyId))
    .limit(1);
  return result ?? null;
}

function presentFields(fields: CompanyDetailsFields) {
  const values = detailValues(fields) as Record<string, unknown>;
  const sent = fields as Record<string, unknown>;
  return Object.fromEntries(Object.entries(values).filter(([key]) => sent[key] !== undefined));
}

function withEstimatedValue(
  current: Record<string, unknown> | null,
  fields: CompanyDetailsFields
): CompanyDetailsFields {
  const sent = fields as Record<string, unknown>;
  const balance: Record<string, unknown> = {};
  for (const key of [...ESTIMATED_VALUE_ASSET_KEYS, ...ESTIMATED_VALUE_LIABILITY_KEYS]) {
    balance[key] = sent[key] !== undefined ? sent[key] : current?.[key];
  }
  return { ...fields, estimatedMarketValue: computeEstimatedValue(balance) };
}

export async function upsertCompanyDetailsRecord(input: {
  companyId: string;
  fields: CompanyDetailsFields;
}) {
  await withAdvisoryLock(
    requireDatabase(),
    "COMPANY_DETAILS_UPSERT",
    input.companyId,
    async tx => {
      const [current] = await tx
        .select()
        .from(companyDetails)
        .where(eq(companyDetails.companyId, input.companyId))
        .limit(1);
      const fields = withEstimatedValue(
        (current ?? null) as Record<string, unknown> | null,
        input.fields
      );
      const values = detailValues(fields);
      const now = new Date();
      await tx
        .insert(companyDetails)
        .values({ id: createId(), companyId: input.companyId, ...values, createdAt: now, updatedAt: now })
        .onConflictDoUpdate({
          target: companyDetails.companyId,
          set: { ...presentFields(fields), updatedAt: now },
        });
    }
  );
}

export function computePerShare(input: {
  capitalSocial?: string | number | null;
  equity?: string | number | null;
  estimatedMarketValue?: string | number | null;
  shareQuantity?: string | number | null;
}) {
  const quantity = Number(input.shareQuantity ?? 0);
  const perShare = (amount: string | number | null | undefined) => {
    if (!Number.isFinite(quantity) || quantity <= 0) return null;
    return round2(Number(amount ?? 0) / quantity);
  };
  return {
    contabil: perShare(input.capitalSocial),
    patrimonial: perShare(input.equity),
    mercado: perShare(input.estimatedMarketValue),
  };
}
