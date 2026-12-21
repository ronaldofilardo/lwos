import { and, eq } from "drizzle-orm";
import { companyStakeholders, documents, otherAssets, people, propertyOwners } from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";

export async function removePersonRecord(familyId: string, personId: string): Promise<{ archivedDocuments: number }> {
  const db = await requireDatabase();
  const [person] = await db.select().from(people)
    .where(and(eq(people.id, personId), eq(people.familyId, familyId))).limit(1);
  if (!person) throw new Error("Pessoa não encontrada nesta família.");
  if (person.isPrimaryContact) {
    throw new Error("Não é possível excluir o titular do projeto. Defina outro titular antes.");
  }

  const [child] = await db.select({ id: people.id }).from(people).where(eq(people.parentPersonId, personId)).limit(1);
  if (child) throw new Error("Não é possível excluir: existem filhos/netos dependentes desta pessoa na árvore.");
  const [owner] = await db.select({ id: propertyOwners.id }).from(propertyOwners).where(eq(propertyOwners.personId, personId)).limit(1);
  if (owner) throw new Error("Não é possível excluir: a pessoa é titular de imóvel.");
  const [stakeholder] = await db.select({ id: companyStakeholders.id }).from(companyStakeholders).where(eq(companyStakeholders.personId, personId)).limit(1);
  if (stakeholder) throw new Error("Não é possível excluir: a pessoa tem participação em sociedade.");
  const [asset] = await db.select({ id: otherAssets.id }).from(otherAssets).where(eq(otherAssets.ownerPersonId, personId)).limit(1);
  if (asset) throw new Error("Não é possível excluir: a pessoa é responsável por ativos.");

  const docsToArchive = await db.select({ id: documents.id }).from(documents)
    .where(and(eq(documents.familyId, familyId), eq(documents.entityId, personId)));
  if (docsToArchive.length) {
    await db.update(documents).set({ status: "DISPENSADO" })
      .where(and(eq(documents.familyId, familyId), eq(documents.entityId, personId)));
  }
  await db.delete(people).where(eq(people.id, personId));
  return { archivedDocuments: docsToArchive.length };
}
