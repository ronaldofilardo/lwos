import { and, eq, ne } from "drizzle-orm";
import type { z } from "zod";
import { people } from "../../../drizzle/schema";
import { migrateFamilyStorageFolder } from "../../lib/family-storage-migration";
import { resolveFamilyStorageFolder } from "../../lib/family-storage-path";
import { requireDatabase } from "../_shared/database";
import { assertCpfNotUsedByAnotherFamily } from "./person-guards";
import type { setPrimaryContactSchema } from "./person-types";

export async function setPrimaryContact(
  input: z.infer<typeof setPrimaryContactSchema>
): Promise<{ migratedFiles: number }> {
  const db = await requireDatabase();
  let oldFolder = "";

  await db.transaction(async tx => {
    const [candidate] = await tx
      .select({ id: people.id, taxId: people.taxId, familyId: people.familyId })
      .from(people)
      .where(and(eq(people.id, input.personId), eq(people.familyId, input.familyId)))
      .limit(1);
    if (!candidate) throw new Error("Pessoa não encontrada nesta família.");
    if (candidate.taxId) await assertCpfNotUsedByAnotherFamily(candidate.taxId, input.familyId);
    oldFolder = await resolveFamilyStorageFolder(input.familyId);

    await tx.update(people).set({ isPrimaryContact: false }).where(eq(people.familyId, input.familyId));
    await tx.update(people).set({ vinculo: null })
      .where(and(eq(people.familyId, input.familyId), eq(people.vinculo, "TITULAR"), ne(people.id, input.personId)));
    await tx.update(people).set({ isPrimaryContact: true, vinculo: "TITULAR" })
      .where(and(eq(people.familyId, input.familyId), eq(people.id, input.personId)));
  });

  const newFolder = await resolveFamilyStorageFolder(input.familyId);
  return migrateFamilyStorageFolder(input.familyId, oldFolder, newFolder);
}
