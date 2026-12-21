import { and, eq } from "drizzle-orm";
import type { z } from "zod";
import { companyStakeholders } from "../../../drizzle/schema";
import { normalizarCpf } from "../../../shared/validation/cpf";
import { withAdvisoryLock } from "../../_shared/advisory-lock";
import { requireDatabase } from "../_shared/database";
import { badRequest, conflict, notFound } from "../_shared/errors";
import { createId } from "../_shared/ids";
import type { stakeholderDeleteSchema, stakeholderInputSchema, stakeholderUpdateSchema } from "./company-stakeholder";

const PCT_EPSILON = 0.001;
type StakeholderRow = { id?: string; personId: string | null; externalName: string | null; percentage: string | null };

const totalPercentage = (rows: StakeholderRow[]) =>
  rows.reduce((sum, row) => sum + Number(row.percentage ?? 0), 0);

export function normalizeName(name: string | null) {
  return (name ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLocaleLowerCase("pt-BR").replace(/\s+/g, " ");
}

function assertStakeholderRules(
  existing: StakeholderRow[],
  personId: string | null,
  externalName: string | null,
  percentage: number
) {
  if (!personId && !externalName) throw badRequest("Informe um membro da família ou o nome do não-membro.");
  if (personId && existing.some(row => row.personId === personId)) {
    throw conflict("Este membro já participa da sociedade.");
  }
  if (externalName && existing.some(row => normalizeName(row.externalName) === normalizeName(externalName))) {
    throw conflict("Este não-membro já participa da sociedade.");
  }
  const currentTotal = totalPercentage(existing);
  if (currentTotal + percentage > 100 + PCT_EPSILON) {
    throw badRequest(`A soma das participações não pode passar de 100% (atual ${currentTotal}%).`);
  }
}

export async function listStakeholderRecords(companyId: string) {
  const db = await requireDatabase();
  return db.select().from(companyStakeholders).where(eq(companyStakeholders.companyId, companyId));
}

export async function createStakeholderRecord(input: z.infer<typeof stakeholderInputSchema>) {
  return withAdvisoryLock(requireDatabase(), "STAKEHOLDER_PERCENT", input.companyId, async tx => {
    const id = createId();
    const externalName = input.externalName?.trim() || null;
    const existing = await tx.select().from(companyStakeholders).where(eq(companyStakeholders.companyId, input.companyId));
    assertStakeholderRules(existing, input.personId ?? null, externalName, input.percentage);
    const externalCpf = input.externalCpf ? normalizarCpf(input.externalCpf) : null;
    await tx.insert(companyStakeholders).values({
      id, companyId: input.companyId, personId: input.personId ?? null,
      externalName, externalCpf, percentage: input.percentage.toFixed(2),
    });
    return id;
  });
}

export async function updateStakeholderRecord(input: z.infer<typeof stakeholderUpdateSchema>) {
  return withAdvisoryLock(requireDatabase(), "STAKEHOLDER_PERCENT", input.companyId, async tx => {
    const [stakeholder] = await tx.select().from(companyStakeholders).where(eq(companyStakeholders.id, input.stakeholderId)).limit(1);
    if (!stakeholder || stakeholder.companyId !== input.companyId) throw notFound("Participação não encontrada.");
    const others = await tx.select().from(companyStakeholders).where(eq(companyStakeholders.companyId, input.companyId));
    const remaining = others.filter(row => row.id !== input.stakeholderId);
    const personId = input.personId !== undefined ? input.personId : stakeholder.personId;
    const externalName = input.externalName !== undefined ? input.externalName.trim() || null : stakeholder.externalName;
    const externalCpf = input.externalCpf !== undefined ? (input.externalCpf ? normalizarCpf(input.externalCpf) : null) : stakeholder.externalCpf;
    const percentage = input.percentage ?? Number(stakeholder.percentage);
    assertStakeholderRules(remaining, personId, externalName, percentage);
    await tx.update(companyStakeholders).set({ personId, externalName, externalCpf, percentage: percentage.toFixed(2) }).where(eq(companyStakeholders.id, input.stakeholderId));
  });
}

export async function removeStakeholderRecord(input: z.infer<typeof stakeholderDeleteSchema>) {
  const db = await requireDatabase();
  const [removed] = await db
    .delete(companyStakeholders)
    .where(and(eq(companyStakeholders.id, input.stakeholderId), eq(companyStakeholders.companyId, input.companyId)))
    .returning({ id: companyStakeholders.id, companyId: companyStakeholders.companyId });
  if (!removed || removed.companyId !== input.companyId) throw notFound("Participação não encontrada.");
  return removed.id;
}
