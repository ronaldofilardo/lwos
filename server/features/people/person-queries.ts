import { and, eq } from "drizzle-orm";
import { people } from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";

export async function getPersonRecord(personId: string) {
  const db = await requireDatabase();
  const [result] = await db.select().from(people).where(eq(people.id, personId)).limit(1);
  return result ?? null;
}

export async function listPeopleByFamily(familyId: string) {
  const db = await requireDatabase();
  return db.select().from(people).where(eq(people.familyId, familyId));
}

export async function getPrimaryContact(familyId: string) {
  const db = await requireDatabase();
  const [primary] = await db
    .select()
    .from(people)
    .where(and(eq(people.familyId, familyId), eq(people.isPrimaryContact, true)))
    .limit(1);
  if (primary) return primary;

  const [byVinculo] = await db
    .select()
    .from(people)
    .where(and(eq(people.familyId, familyId), eq(people.vinculo, "TITULAR")))
    .limit(1);
  return byVinculo ?? null;
}
