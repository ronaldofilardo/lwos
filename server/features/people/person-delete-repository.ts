import { and, eq } from "drizzle-orm";
import {
  companyStakeholders,
  documents,
  otherAssets,
  people,
  propertyOwners,
} from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";
import { conflict, notFound } from "../_shared/errors";
import { runInTransaction } from "../_shared/transaction";

/**
 * Exclui a pessoa de forma atômica caso não possua vínculos patrimoniais,
 * arquivando documentos sem apagar arquivos do storage.
 */
export async function removePersonRecord(
  familyId: string,
  personId: string
): Promise<{ archivedDocuments: number }> {
  const db = await requireDatabase();
  return runInTransaction(db, async tx => {
    const [person] = await tx
      .select()
      .from(people)
      .where(and(eq(people.id, personId), eq(people.familyId, familyId)))
      .limit(1);
    if (!person) throw notFound("Pessoa não encontrada nesta família.");

    const [owner] = await tx
      .select({ id: propertyOwners.id })
      .from(propertyOwners)
      .where(eq(propertyOwners.personId, personId))
      .limit(1);
    if (owner) throw conflict("Não é possível excluir: a pessoa é titular de imóvel.");

    const [stakeholder] = await tx
      .select({ id: companyStakeholders.id })
      .from(companyStakeholders)
      .where(eq(companyStakeholders.personId, personId))
      .limit(1);
    if (stakeholder) throw conflict("Não é possível excluir: a pessoa tem participação em sociedade.");

    const [asset] = await tx
      .select({ id: otherAssets.id })
      .from(otherAssets)
      .where(eq(otherAssets.ownerPersonId, personId))
      .limit(1);
    if (asset) throw conflict("Não é possível excluir: a pessoa é responsável por ativos.");

    const docsToArchive = await tx
      .select({ id: documents.id })
      .from(documents)
      .where(and(eq(documents.familyId, familyId), eq(documents.entityId, personId)));
    if (docsToArchive.length) {
      await tx
        .update(documents)
        .set({ status: "DISPENSADO" })
        .where(and(eq(documents.familyId, familyId), eq(documents.entityId, personId)));
    }
    await tx.delete(people).where(eq(people.id, personId));
    return { archivedDocuments: docsToArchive.length };
  });
}
