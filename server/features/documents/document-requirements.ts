import { and, eq, inArray } from "drizzle-orm";
import { documents } from "../../../drizzle/schema";
import { COMPANY_BALANCE_CATEGORIES } from "../../../shared/domain/balance-documents";
import { requireDatabase } from "../_shared/database";
import { createId } from "../_shared/ids";
import { runInTransaction } from "../_shared/transaction";

export { COMPANY_BALANCE_CATEGORIES };
export { reconcileFamilyDocumentRequirements } from "./document-family-reconcile";

export const COMPANY_LTD_CATEGORIES = [
  "Comprovante de Inscrição no CNPJ", "Contrato Social Consolidado",
  ...COMPANY_BALANCE_CATEGORIES, "Acordo de Sócios", "Livro Razão do Imobilizado",
] as const;
export const COMPANY_SA_EXTRA_CATEGORIES = [
  "Livro de Registro de Ações Nominativas", "Livro de Transferência de Ações",
] as const;
export const COMPANY_OFFSHORE_CATEGORIES = [
  "Certificate of Incorporation", "Memorandum & Articles of Association",
  "Register of Members", "Register of Directors", "Share Certificate(s)",
  "Certificate of Good Standing", "Balance Sheet",
] as const;

export function computePropertyCategories(property: { kind?: string | null; hasRegistration?: boolean | null }): string[] {
  const registrationDoc = property.hasRegistration === false ? "Escritura ou contrato de compra e venda" : "Matrícula atualizada";
  if (property.kind === "RURAL") return ["ITR", registrationDoc, "CAR", "CCIR"];
  if (property.kind === "URBANO") return ["IPTU", registrationDoc];
  return [registrationDoc, "IPTU ou ITR"];
}

export function computeCompanyCategories(company: { isOffshore?: boolean | null; societaryType?: string | null }): string[] {
  if (company.isOffshore) return [...COMPANY_OFFSHORE_CATEGORIES];
  if (company.societaryType === "SA") return [...COMPANY_LTD_CATEGORIES, ...COMPANY_SA_EXTRA_CATEGORIES];
  return [...COMPANY_LTD_CATEGORIES];
}

export const computeAssetCategories = (): string[] => [];

export type EntityType = "PESSOA" | "IMOVEL" | "SOCIEDADE" | "ATIVO";
export type RequirementInput = { familyId: string; entityType: EntityType; entityId: string; categories: readonly string[] };
export type ReconcileResult = { created: number; removed: number };

export async function reconcileEntityDocuments(input: RequirementInput): Promise<ReconcileResult> {
  const db = await requireDatabase();
  return runInTransaction(db, async tx => {
    const existing = await tx
      .select({ id: documents.id, category: documents.category, status: documents.status, currentVersion: documents.currentVersion })
      .from(documents)
      .where(and(eq(documents.familyId, input.familyId), eq(documents.entityType, input.entityType), eq(documents.entityId, input.entityId)));

    const required = Array.from(new Set(input.categories));
    const known = new Set(existing.map(row => row.category));
    const missing = required.filter(category => !known.has(category));
    if (missing.length) {
      const now = new Date();
      await tx.insert(documents).values(
        missing.map(category => ({
          id: createId(), familyId: input.familyId, entityType: input.entityType,
          entityId: input.entityId, category, status: "PENDENTE" as const,
          currentVersion: 0, createdAt: now, updatedAt: now,
        }))
      );
    }

    const requiredSet = new Set(required);
    const staleIds = existing
      .filter(row => !requiredSet.has(row.category) && row.status === "PENDENTE" && row.currentVersion === 0)
      .map(row => row.id);
    if (staleIds.length) {
      await tx.delete(documents).where(inArray(documents.id, staleIds));
    }
    return { created: missing.length, removed: staleIds.length };
  });
}
