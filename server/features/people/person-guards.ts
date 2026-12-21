import { and, eq, ne } from "drizzle-orm";
import { people } from "../../../drizzle/schema";
import { idadeEmAnosCompletos, isNascimentoValido } from "../../../shared/validation";
import { findFamilyIdByPrimaryContactCpf } from "../../lib/family-storage-path";
import { getFamilyRecord } from "../families/family-repository";
import { requireDatabase } from "../_shared/database";
import { isMarriedStatus } from "./person-types";
import { getPrimaryContact } from "./person-queries";

export async function assertCpfNotUsedByAnotherFamily(taxId: string, familyId: string) {
  const conflictingFamilyId = await findFamilyIdByPrimaryContactCpf(taxId, familyId);
  if (!conflictingFamilyId) return;
  const conflictingFamily = await getFamilyRecord(conflictingFamilyId);
  const familyLabel = conflictingFamily?.name ?? `família ${conflictingFamilyId}`;
  throw new Error(
    `Este CPF já consta como titular de outro projeto («${familyLabel}»). Um CPF só pode ser titular de um projeto. Corrija o CPF ou ajuste o cadastro no outro projeto.`
  );
}

export async function assertParentMatches(familyId: string, parentPersonId: string, expectedVinculo: "FILHO" | "NETO") {
  const db = await requireDatabase();
  const [parent] = await db.select({ id: people.id, vinculo: people.vinculo, fullName: people.fullName })
    .from(people).where(and(eq(people.id, parentPersonId), eq(people.familyId, familyId))).limit(1);
  if (!parent) throw new Error("Pai/mãe não encontrado nesta família.");
  if (parent.vinculo !== expectedVinculo) {
    throw new Error(
      expectedVinculo === "FILHO"
        ? "O pai/mãe de um neto(a) deve ter vínculo Filho(a)."
        : "O pai/mãe de um bisneto(a) deve ter vínculo Neto(a)."
    );
  }
  return parent;
}

function isMinor(birthDate: string | null | undefined): boolean {
  return Boolean(birthDate && isNascimentoValido(birthDate) && idadeEmAnosCompletos(birthDate) < 18);
}

export function resolveCivilFields(input: {
  vinculo: string; civilStatus?: string | null; maritalRegime?: string | null; birthDate?: string | null;
}): {
  civilStatus: "SOLTEIRO" | "DIVORCIADO" | "VIUVO" | "CASADO" | "UNIAO_ESTAVEL";
  maritalRegime: "CPB" | "CUB" | "STB" | "STOB" | "NA";
} {
  let civilStatus = input.civilStatus ?? undefined;
  let maritalRegime = input.maritalRegime ?? undefined;
  if (isMinor(input.birthDate)) { civilStatus = "SOLTEIRO"; maritalRegime = "NA"; }
  else if (input.vinculo === "CONJUGE") { civilStatus = civilStatus ?? "CASADO"; maritalRegime = maritalRegime ?? "CPB"; }
  else if (civilStatus && !isMarriedStatus(civilStatus)) { maritalRegime = "NA"; }
  return {
    civilStatus: civilStatus as "SOLTEIRO" | "DIVORCIADO" | "VIUVO" | "CASADO" | "UNIAO_ESTAVEL",
    maritalRegime: maritalRegime as "CPB" | "CUB" | "STB" | "STOB" | "NA",
  };
}

export async function assertCpfNotDuplicatedInFamily(familyId: string, taxId: string, excludePersonId?: string) {
  const db = await requireDatabase();
  const condition = excludePersonId
    ? and(eq(people.familyId, familyId), eq(people.taxId, taxId), ne(people.id, excludePersonId))
    : and(eq(people.familyId, familyId), eq(people.taxId, taxId));
  const [duplicate] = await db.select({ id: people.id, fullName: people.fullName }).from(people).where(condition).limit(1);
  if (duplicate) throw new Error(`Este CPF já está cadastrado neste projeto (${duplicate.fullName}).`);
}

export async function assertConjugeNotDuplicated(familyId: string) {
  const db = await requireDatabase();
  const [existing] = await db.select({ id: people.id }).from(people)
    .where(and(eq(people.familyId, familyId), eq(people.vinculo, "CONJUGE"))).limit(1);
  if (existing) throw new Error("Este projeto já possui um cônjuge. Edite o registro existente.");
}

export async function assertTitularExistsForDependent(familyId: string) {
  if (!(await getPrimaryContact(familyId))) {
    throw new Error("Esta família ainda não tem titular marcado. Defina o titular antes de marcar um dependente.");
  }
}

export async function assertBirthAfterParent(familyId: string, parentPersonId: string, birthDate: string) {
  const db = await requireDatabase();
  const [parent] = await db.select({ birthDate: people.birthDate, fullName: people.fullName })
    .from(people).where(and(eq(people.id, parentPersonId), eq(people.familyId, familyId))).limit(1);
  if (parent?.birthDate && birthDate < parent.birthDate) {
    throw new Error(`Data de nascimento anterior à do pai/mãe (${parent.fullName}). Confira as datas.`);
  }
}
