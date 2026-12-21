import { and, eq } from "drizzle-orm";
import type { z } from "zod";
import { people } from "../../../drizzle/schema";
import { migrateFamilyStorageFolder } from "../../lib/family-storage-migration";
import { resolveFamilyStorageFolder } from "../../lib/family-storage-path";
import { requireDatabase } from "../_shared/database";
import { syncDependentIrpfStatus } from "../documents/dependent-irpf";
import { normalizePersonName } from "./normalize-name";
import {
  assertBirthAfterParent, assertCpfNotDuplicatedInFamily,
  assertCpfNotUsedByAnotherFamily, assertTitularExistsForDependent, resolveCivilFields,
} from "./person-guards";
import { getPrimaryContact } from "./person-queries";
import { collectPersonIssues, type personUpdateSchema } from "./person-types";

type UpdateInput = z.infer<typeof personUpdateSchema>;
type CivilPair = ReturnType<typeof resolveCivilFields>;

function buildAddressPatch(input: UpdateInput) {
  if (input.addressSameAsPrimary) {
    return { addressSameAsPrimary: true, cep: null, street: null, number: null, complement: null, district: null, city: null, uf: null };
  }
  return {
    addressSameAsPrimary: false,
    cep: input.cep || null, street: input.street || null, number: input.number || null,
    complement: input.complement || null, district: input.district || null,
    city: input.city || null, uf: input.uf || null,
  };
}

function buildUpdatePayload(input: UpdateInput, civil: CivilPair, isDependent: boolean) {
  return {
    fullName: input.fullName, email: input.email || null, taxId: input.taxId || null,
    birthDate: input.birthDate || null, civilStatus: civil.civilStatus, maritalRegime: civil.maritalRegime,
    exSpouseNote: input.exSpouseNote || null, spouseName: input.spouseName?.trim() || null,
    spouseCpf: input.spouseCpf?.trim() || null, isDependent, phone: input.phone || null,
    ...buildAddressPatch(input),
  };
}

async function assertSpouseNameMatchesTitular(familyId: string, fullName: string) {
  const titular = await getPrimaryContact(familyId);
  if (titular?.spouseName && normalizePersonName(fullName) !== normalizePersonName(titular.spouseName)) {
    throw new Error(`O cônjuge cadastrado deve ter o mesmo nome informado no cadastro do titular («${titular.spouseName}»).`);
  }
}

async function validatePersonUpdate(
  input: UpdateInput,
  person: { vinculo: string | null; parentPersonId: string | null; taxId: string | null; isDependent: boolean }
) {
  const issues = collectPersonIssues({ ...input, vinculo: person.vinculo ?? "" });
  if (issues.length) throw new Error(issues[0].message);
  if (person.parentPersonId && input.birthDate) {
    await assertBirthAfterParent(input.familyId, person.parentPersonId, input.birthDate);
  }
  if (input.taxId && input.taxId !== person.taxId) {
    await assertCpfNotDuplicatedInFamily(input.familyId, input.taxId, input.personId);
  }
  if (person.vinculo === "CONJUGE" && input.fullName) {
    await assertSpouseNameMatchesTitular(input.familyId, input.fullName);
  }
  const isDependent = input.isDependent ?? person.isDependent;
  if (isDependent && person.vinculo !== "TITULAR") await assertTitularExistsForDependent(input.familyId);
  return isDependent;
}

export async function updatePersonRecord(input: UpdateInput) {
  const db = await requireDatabase();
  const [person] = await db.select().from(people)
    .where(and(eq(people.id, input.personId), eq(people.familyId, input.familyId))).limit(1);
  if (!person) throw new Error("Pessoa não encontrada nesta família.");

  const isDependent = await validatePersonUpdate(input, person);
  const civil = resolveCivilFields({
    vinculo: person.vinculo ?? "", civilStatus: input.civilStatus ?? person.civilStatus,
    maritalRegime: input.maritalRegime ?? person.maritalRegime, birthDate: input.birthDate,
  });
  const needsMigration = Boolean(input.taxId) && input.taxId !== person.taxId && Boolean(person.isPrimaryContact);
  let oldFolder = "";

  await db.transaction(async tx => {
    if (needsMigration && input.taxId) {
      await assertCpfNotUsedByAnotherFamily(input.taxId, input.familyId);
      oldFolder = await resolveFamilyStorageFolder(input.familyId);
    }
    await tx.update(people).set(buildUpdatePayload(input, civil, isDependent)).where(eq(people.id, input.personId));
  });

  const migratedFiles = needsMigration
    ? (await migrateFamilyStorageFolder(input.familyId, oldFolder, await resolveFamilyStorageFolder(input.familyId))).migratedFiles
    : 0;
  if (isDependent && person.vinculo !== "TITULAR") await syncDependentIrpfStatus(input.familyId);
  return { personId: input.personId, migratedFiles };
}
