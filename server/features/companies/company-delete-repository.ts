import { and, eq } from "drizzle-orm";
import {
  certidoes,
  companies,
  companyDetails,
  companyStakeholders,
  documents,
  propertyOwners,
} from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";
import { conflict, notFound } from "../_shared/errors";
import { runInTransaction } from "../_shared/transaction";

/**
 * Remove a sociedade e seus vínculos internos (sócios, certidões, detalhes) em
 * transação única, arquivando documentos sem apagar arquivos do storage.
 */
export async function removeCompanyRecord(
  familyId: string,
  companyId: string
): Promise<{ archivedDocuments: number }> {
  const db = await requireDatabase();
  return runInTransaction(db, async tx => {
    const [company] = await tx
      .select()
      .from(companies)
      .where(and(eq(companies.id, companyId), eq(companies.familyId, familyId)))
      .limit(1);
    if (!company) throw notFound("Sociedade não encontrada nesta família.");

    const [owner] = await tx
      .select({ id: propertyOwners.id })
      .from(propertyOwners)
      .where(eq(propertyOwners.companyId, companyId))
      .limit(1);
    if (owner) {
      throw conflict(
        "Não é possível excluir: a sociedade é titular de imóvel. Remova a titularidade antes."
      );
    }

    const docsToArchive = await tx
      .select({ id: documents.id })
      .from(documents)
      .where(
        and(
          eq(documents.familyId, familyId),
          eq(documents.entityType, "SOCIEDADE"),
          eq(documents.entityId, companyId)
        )
      );
    if (docsToArchive.length) {
      await tx
        .update(documents)
        .set({ status: "DISPENSADO" })
        .where(
          and(
            eq(documents.familyId, familyId),
            eq(documents.entityType, "SOCIEDADE"),
            eq(documents.entityId, companyId)
          )
        );
    }

    await tx
      .delete(certidoes)
      .where(
        and(
          eq(certidoes.familyId, familyId),
          eq(certidoes.scope, "SOCIEDADE"),
          eq(certidoes.subjectId, companyId)
        )
      );
    await tx.delete(companyStakeholders).where(eq(companyStakeholders.companyId, companyId));
    await tx.delete(companyDetails).where(eq(companyDetails.companyId, companyId));
    await tx.delete(companies).where(eq(companies.id, companyId));

    return { archivedDocuments: docsToArchive.length };
  });
}
