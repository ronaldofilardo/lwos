import { and, eq } from "drizzle-orm";
import type { z } from "zod";
import { documents, families as familiesTable, leads, people, projects } from "../../../drizzle/schema";
import { isCpfValido } from "../../../shared/validation";
import { requireDatabase } from "../_shared/database";
import { createId } from "../_shared/ids";
import { ensureCertidoesForSubject } from "../certidoes/certidao-repository";
import { computePersonCategories } from "../documents/person-document-categories";
import { getLeadRecord } from "./lead-repository";
import type { leadAcceptSchema } from "./lead-types";

export async function acceptLeadRecord(
  input: z.infer<typeof leadAcceptSchema>,
  reviewedBy: number
) {
  const lead = await getLeadRecord(input.leadId);
  if (!lead) throw new Error("Interessado não encontrado.");
  if (lead.status !== "PENDENTE") throw new Error("Este interessado já foi analisado.");
  if (!isCpfValido(lead.taxId)) {
    throw new Error("CPF do interessado é inválido. Recuse este lead e solicite um novo envio.");
  }

  const db = await requireDatabase();
  const result = await db.transaction(async tx => {
    const familyId = createId();
    const projectId = createId();
    await tx.insert(familiesTable).values({ id: familyId, name: input.familyName, createdBy: String(reviewedBy) });
    await tx.insert(projects).values({ id: projectId, familyId, title: input.familyName });

    const personId = createId();
    if (input.civilStatus) {
      await tx.update(people).set({ isPrimaryContact: false }).where(eq(people.familyId, familyId));
    }
    await tx.insert(people).values({
      id: personId, familyId, fullName: lead.fullName, email: lead.email,
      taxId: lead.taxId, birthDate: lead.birthDate, civilStatus: input.civilStatus,
      maritalRegime: input.maritalRegime, vinculo: "TITULAR", isPrimaryContact: true,
    });
    await tx.insert(documents).values(
      computePersonCategories({ vinculo: "TITULAR", civilStatus: input.civilStatus }).map(category => ({
        id: createId(), familyId, entityType: "PESSOA" as const, entityId: personId,
        category, status: "PENDENTE" as const, currentVersion: 0,
        createdAt: new Date(), updatedAt: new Date(),
      }))
    );

    const accepted = await tx.update(leads)
      .set({ status: "ACEITO", familyId, reviewedBy })
      .where(and(eq(leads.id, input.leadId), eq(leads.status, "PENDENTE")))
      .returning({ id: leads.id });
    if (accepted.length === 0) throw new Error("Este interessado já foi analisado.");
    return { familyId, personId };
  });

  await ensureCertidoesForSubject({ familyId: result.familyId, scope: "PESSOA", subjectId: result.personId });
  return result;
}

export async function rejectLeadRecord(leadId: string, reviewedBy: number, reviewNote?: string) {
  const lead = await getLeadRecord(leadId);
  if (!lead) throw new Error("Interessado não encontrado.");
  if (lead.status !== "PENDENTE") throw new Error("Este interessado já foi analisado.");

  const db = await requireDatabase();
  const rejected = await db.update(leads)
    .set({ status: "RECUSADO", reviewedBy, reviewNote: reviewNote || null })
    .where(and(eq(leads.id, leadId), eq(leads.status, "PENDENTE")))
    .returning({ id: leads.id });
  if (rejected.length === 0) throw new Error("Este interessado já foi analisado.");
  return { success: true, leadId, fullName: lead.fullName };
}
