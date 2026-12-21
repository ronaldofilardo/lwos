import { z } from "zod";
import { Permission } from "../../../shared/domain/permissions";
import { protectedProcedure, router } from "../../_core/trpc";
import { notFound } from "../_shared/errors";
import { requirePermission } from "../access/authorization";
import { assertFamilyAccess } from "../access/family-access";
import { recordAudit } from "../audit/audit-repository";
import { proposalClientProcedures } from "./proposal-client-procedures";
import {
  createProposalRecord, getProposalRecord, listProposalRecords,
  removeProposalRecord, reopenProposalRecord, reviewCounterProposalRecord, updateProposalRecord,
} from "./proposal-repository";
import {
  createProposalSchema, removeProposalSchema, reopenProposalSchema, reviewCounterProposalSchema, updateProposalSchema,
} from "./proposal-types";

export const proposalRouter = router({
  list: protectedProcedure.input(z.object({ familyId: z.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return listProposalRecords(input.familyId);
  }),
  create: protectedProcedure.input(createProposalSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPOSAL_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    const proposalId = await createProposalRecord(input);
    await recordAudit({
      action: "PROPOSTA_FINANCEIRA_CRIADA", entityType: "PROPOSTA_FINANCEIRA",
      entityId: proposalId, actorUserId: user.id, familyId: input.familyId,
      metadata: { proposedValue: input.proposedValue },
    });
    return { proposalId };
  }),
  ...proposalClientProcedures,
  reviewCounterProposal: protectedProcedure.input(reviewCounterProposalSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPOSAL_REVIEW_COUNTER);
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira não encontrada.");
    await assertFamilyAccess(ctx, proposal.familyId);
    await reviewCounterProposalRecord({
      proposalId: input.proposalId, decision: input.decision, socioUserId: user.id, notes: input.notes,
    });
    const action = input.decision === "ACEITAR" ? "CONTRAPROPOSTA_ACEITA_PELO_SOCIO" : "CONTRAPROPOSTA_RECUSADA_PELO_SOCIO";
    await recordAudit({
      action, entityType: "PROPOSTA_FINANCEIRA", entityId: input.proposalId,
      actorUserId: user.id, familyId: proposal.familyId,
      metadata: { decision: input.decision, notes: input.notes || "" },
    });
    return { success: true };
  }),
  update: protectedProcedure.input(updateProposalSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPOSAL_UPDATE);
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira não encontrada.");
    await assertFamilyAccess(ctx, proposal.familyId);
    await updateProposalRecord(input);
    await recordAudit({
      action: "PROPOSTA_FINANCEIRA_ATUALIZADA", entityType: "PROPOSTA_FINANCEIRA",
      entityId: input.proposalId, actorUserId: user.id, familyId: proposal.familyId, metadata: input,
    });
    return { success: true };
  }),
  reopen: protectedProcedure.input(reopenProposalSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPOSAL_UPDATE);
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira não encontrada.");
    await assertFamilyAccess(ctx, proposal.familyId);
    await reopenProposalRecord(input.proposalId);
    await recordAudit({
      action: "PROPOSTA_FINANCEIRA_REABERTA", entityType: "PROPOSTA_FINANCEIRA",
      entityId: input.proposalId, actorUserId: user.id, familyId: proposal.familyId,
    });
    return { success: true };
  }),
  remove: protectedProcedure.input(removeProposalSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPOSAL_REMOVE);
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira não encontrada.");
    await assertFamilyAccess(ctx, proposal.familyId);
    await removeProposalRecord(input.proposalId);
    await recordAudit({
      action: "PROPOSTA_FINANCEIRA_EXCLUIDA", entityType: "PROPOSTA_FINANCEIRA",
      entityId: input.proposalId, actorUserId: user.id, familyId: proposal.familyId,
    });
    return { success: true };
  }),
});
