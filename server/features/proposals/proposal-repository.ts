import { and, desc, eq, inArray } from "drizzle-orm";
import type { z } from "zod";
import { financialProposals } from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";
import { conflict } from "../_shared/errors";
import { createId } from "../_shared/ids";
import type { createProposalSchema } from "./proposal-types";

type ProposalStatus =
  | "RASCUNHO"
  | "ENVIADA"
  | "ACEITA"
  | "CONTRAPROPOSTA_RECEBIDA"
  | "RECUSADA";

async function transitionProposal(
  proposalId: string,
  allowedFrom: ProposalStatus[],
  values: Partial<typeof financialProposals.$inferInsert>
) {
  const db = await requireDatabase();
  const updated = await db
    .update(financialProposals)
    .set({ ...values, updatedAt: new Date() })
    .where(
      and(
        eq(financialProposals.id, proposalId),
        inArray(financialProposals.status, allowedFrom)
      )
    )
    .returning({ id: financialProposals.id });
  if (updated.length === 0) {
    throw conflict("Transição de status inválida para esta proposta.");
  }
}

export async function createProposalRecord(
  input: z.infer<typeof createProposalSchema>
) {
  const db = await requireDatabase();
  const id = createId();
  await db.insert(financialProposals).values({
    id,
    familyId: input.familyId,
    scopeDescription: input.scopeDescription,
    proposedValue: input.proposedValue.toFixed(2),
    status: "ENVIADA",
  });
  return id;
}

export async function listProposalRecords(familyId: string) {
  const db = await requireDatabase();
  return db
    .select()
    .from(financialProposals)
    .where(eq(financialProposals.familyId, familyId))
    .orderBy(desc(financialProposals.createdAt));
}

export async function getProposalRecord(proposalId: string) {
  const db = await requireDatabase();
  const [result] = await db
    .select()
    .from(financialProposals)
    .where(eq(financialProposals.id, proposalId))
    .limit(1);
  return result ?? null;
}

export async function acceptProposalRecord(proposalId: string, clientNotes?: string) {
  await transitionProposal(proposalId, ["ENVIADA"], {
    status: "ACEITA",
    clientNotes: clientNotes || null,
    acceptedAt: new Date(),
  });
}

export async function declineProposalRecord(proposalId: string, clientNotes?: string) {
  await transitionProposal(proposalId, ["ENVIADA"], {
    status: "RECUSADA",
    clientNotes: clientNotes || null,
  });
}

export async function submitCounterProposalRecord(input: {
  proposalId: string;
  counterProposalValue: number;
  counterProposalNotes: string;
}) {
  await transitionProposal(input.proposalId, ["ENVIADA"], {
    status: "CONTRAPROPOSTA_RECEBIDA",
    counterProposalValue: input.counterProposalValue.toFixed(2),
    counterProposalNotes: input.counterProposalNotes,
  });
}

export async function reviewCounterProposalRecord(input: {
  proposalId: string;
  decision: "ACEITAR" | "RECUSAR";
  socioUserId: number;
  notes?: string;
}) {
  const status = input.decision === "ACEITAR" ? "ACEITA" : "RECUSADA";
  await transitionProposal(input.proposalId, ["CONTRAPROPOSTA_RECEBIDA"], {
    status,
    approvedBySocioId: String(input.socioUserId),
    acceptedAt: input.decision === "ACEITAR" ? new Date() : null,
    clientNotes: input.notes || null,
  });
}

export async function updateProposalRecord(input: {
  proposalId: string;
  scopeDescription?: string;
  proposedValue?: number;
}) {
  const setValues: Partial<typeof financialProposals.$inferInsert> = {};
  if (input.scopeDescription !== undefined) {
    setValues.scopeDescription = input.scopeDescription;
  }
  if (input.proposedValue !== undefined) {
    setValues.proposedValue = input.proposedValue.toFixed(2);
  }
  await transitionProposal(input.proposalId, ["RASCUNHO", "ENVIADA"], setValues);
}

export async function reopenProposalRecord(proposalId: string) {
  await transitionProposal(proposalId, ["ACEITA", "RECUSADA"], {
    status: "ENVIADA",
    acceptedAt: null,
    approvedBySocioId: null,
  });
}

export async function removeProposalRecord(proposalId: string) {
  const db = await requireDatabase();
  await db.delete(financialProposals).where(eq(financialProposals.id, proposalId));
}
