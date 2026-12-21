import { and, eq } from "drizzle-orm";
import { documents, properties, propertyOwners } from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";
import { conflict, notFound } from "../_shared/errors";
import { runInTransaction } from "../_shared/transaction";

/**
 * Exclui o imóvel de forma atômica, arquivando documentos vinculados sem apagar
 * arquivos físicos do storage.
 */
export async function removePropertyRecord(
  familyId: string,
  propertyId: string
): Promise<{ archivedDocuments: number }> {
  const db = await requireDatabase();
  return runInTransaction(db, async tx => {
    const [property] = await tx
      .select()
      .from(properties)
      .where(and(eq(properties.id, propertyId), eq(properties.familyId, familyId)))
      .limit(1);
    if (!property) throw notFound("Imóvel não encontrado nesta família.");

    const [owner] = await tx
      .select({ id: propertyOwners.id })
      .from(propertyOwners)
      .where(eq(propertyOwners.propertyId, propertyId))
      .limit(1);
    if (owner) {
      throw conflict("Não é possível excluir: remova as titularidades do imóvel antes.");
    }

    const docs = await tx
      .select({ id: documents.id })
      .from(documents)
      .where(and(eq(documents.familyId, familyId), eq(documents.entityId, propertyId)));
    if (docs.length) {
      await tx
        .update(documents)
        .set({ status: "DISPENSADO" })
        .where(and(eq(documents.familyId, familyId), eq(documents.entityId, propertyId)));
    }
    await tx.delete(properties).where(eq(properties.id, propertyId));
    return { archivedDocuments: docs.length };
  });
}
