import { and, eq } from "drizzle-orm";
import type { z } from "zod";
import { documents, people } from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";
import { createId } from "../_shared/ids";
import { syncDependentIrpfStatus } from "../documents/dependent-irpf";
import { computePersonCategories } from "../documents/person-document-categories";
import { normalizePersonName } from "./normalize-name";
import {
  assertBirthAfterParent, assertConjugeNotDuplicated, assertCpfNotDuplicatedInFamily,
  assertCpfNotUsedByAnotherFamily, assertParentMatches, assertTitularExistsForDependent, resolveCivilFields,
} from "./person-guards";
import { getPrimaryContact } from "./person-queries";
import { collectPersonIssues, type personInputSchema } from "./person-types";

type CreateInput = z.infer<typeof personInputSchema>;
type DbInstance = Awaited<ReturnType<typeof requireDatabase>>;
type CivilPair = ReturnType<typeof resolveCivilFields>;

function buildAddressFields(input: CreateInput) {
  const same = Boolean(input.addressSameAsPrimary);
  return {
    addressSameAsPrimary: same,
    cep: same ? null : input.cep || null, street: same ? null : input.street || null,
    number: same ? null : input.number || null, complement: same ? null : input.complement || null,
    district: same ? null : input.district || null, city: same ? null : input.city || null,
    uf: same ? null : input.uf || null,
  };
}

function buildPersonInsertValues(id: string, input: CreateInput, targetVinculo: CreateInput["vinculo"], isPrimary: boolean, civil: CivilPair) {
  return {
    id, familyId: input.familyId, fullName: input.fullName, email: input.email || null,
    taxId: input.taxId || null, birthDate: input.birthDate || null,
    civilStatus: civil.civilStatus, maritalRegime: civil.maritalRegime,
    exSpouseNote: input.exSpouseNote || null, vinculo: targetVinculo, parentPersonId: input.parentPersonId || null,
    spouseName: input.spouseName?.trim() || null, spouseCpf: input.spouseCpf?.trim() || null,
    isPrimaryContact: isPrimary, isDependent: input.isDependent ?? false, phone: input.phone || null,
    ...buildAddressFields(input),
  };
}

async function resolveSpouseInheritance(db: DbInstance, input: CreateInput) {
  if (input.vinculo !== "CONJUGE") return { civilStatus: input.civilStatus, maritalRegime: input.maritalRegime };
  await assertConjugeNotDuplicated(input.familyId);
  const titular = await getPrimaryContact(input.familyId);
  if (titular?.spouseName && normalizePersonName(input.fullName) !== normalizePersonName(titular.spouseName)) {
    throw new Error(`O cônjuge cadastrado deve ter o mesmo nome informado no cadastro do titular («${titular.spouseName}»).`);
  }
  if (titular && !titular.spouseName && input.fullName) {
    await db.update(people).set({ spouseName: input.fullName.trim() }).where(eq(people.id, titular.id));
  }
  return { civilStatus: input.civilStatus ?? titular?.civilStatus, maritalRegime: input.maritalRegime ?? titular?.maritalRegime };
}

async function validatePersonCreation(input: CreateInput) {
  const issues = collectPersonIssues(input);
  if (issues.length) throw new Error(issues[0].message);
  if (input.vinculo === "NETO" && input.parentPersonId) await assertParentMatches(input.familyId, input.parentPersonId, "FILHO");
  if (input.vinculo === "BISNETO" && input.parentPersonId) await assertParentMatches(input.familyId, input.parentPersonId, "NETO");
  if (input.parentPersonId && input.birthDate) await assertBirthAfterParent(input.familyId, input.parentPersonId, input.birthDate);
  await assertCpfNotDuplicatedInFamily(input.familyId, input.taxId);
}

export async function addPersonRecord(input: CreateInput) {
  const db = await requireDatabase();
  const id = createId();
  await validatePersonCreation(input);
  const civil = resolveCivilFields({ ...input, ...(await resolveSpouseInheritance(db, input)) });
  if (input.isDependent && input.vinculo !== "TITULAR") await assertTitularExistsForDependent(input.familyId);

  await db.transaction(async tx => {
    const [existingPrimary] = await tx.select({ id: people.id }).from(people)
      .where(and(eq(people.familyId, input.familyId), eq(people.isPrimaryContact, true))).limit(1);
    const isTitularVinculo = input.vinculo === "TITULAR" || !input.vinculo;
    const targetVinculo = isTitularVinculo ? "TITULAR" : input.vinculo;
    const isPrimary = Boolean(input.isPrimaryContact) || input.vinculo === "TITULAR" || (isTitularVinculo && !existingPrimary);
    if (isPrimary) {
      if (input.taxId) await assertCpfNotUsedByAnotherFamily(input.taxId, input.familyId);
      await tx.update(people).set({ isPrimaryContact: false }).where(eq(people.familyId, input.familyId));
      if (targetVinculo === "TITULAR") {
        await tx.update(people).set({ vinculo: null }).where(and(eq(people.familyId, input.familyId), eq(people.vinculo, "TITULAR")));
      }
    }
    await tx.insert(people).values(buildPersonInsertValues(id, input, targetVinculo, isPrimary, civil));
    await tx.insert(documents).values(
      computePersonCategories({ vinculo: targetVinculo, civilStatus: civil.civilStatus }).map(category => ({
        id: createId(), familyId: input.familyId, entityType: "PESSOA" as const, entityId: id,
        category, status: "PENDENTE" as const, currentVersion: 0, createdAt: new Date(), updatedAt: new Date(),
      }))
    );
  });
  if (input.isDependent && input.vinculo !== "TITULAR") await syncDependentIrpfStatus(input.familyId);
  return id;
}
