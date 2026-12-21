import { protectedProcedure } from "../../_core/trpc";
import { notFound } from "../_shared/errors";
import { assertFamilyAccess } from "../access/family-access";
import { recordAudit } from "../audit/audit-repository";
import {
  acceptProposalRecord,
  declineProposalRecord,
  getProposalRecord,
  submitCounterProposalRecord,
} from "./proposal-repository";
import {
  acceptProposalSchema,
  counterProposalSchema,
  declineProposalSchema,
} from "./proposal-types";

export const proposalClientProcedures = {
  accept: protectedProcedure
    .input(acceptProposalSchema)
    .mutation(async ({ ctx, input }) => {
      const proposal = await getProposalRecord(input.proposalId);
      if (!proposal) throw notFound("Proposta financeira não encontrada.");
      const user = await assertFamilyAccess(ctx, proposal.familyId);
      await acceptProposalRecord(input.proposalId, input.clientNotes);
      await recordAudit({
        action: "PROPOSTA_FINANCEIRA_ACEITA",
        entityType: "PROPOSTA_FINANCEIRA",
        entityId: input.proposalId,
        actorUserId: user.id,
        familyId: proposal.familyId,
      });
      return { success: true };
    }),
  decline: protectedProcedure
    .input(declineProposalSchema)
    .mutation(async ({ ctx, input }) => {
      const proposal = await getProposalRecord(input.proposalId);
      if (!proposal) throw notFound("Proposta financeira não encontrada.");
      const user = await assertFamilyAccess(ctx, proposal.familyId);
      await declineProposalRecord(input.proposalId, input.clientNotes);
      await recordAudit({
        action: "PROPOSTA_FINANCEIRA_RECUSADA",
        entityType: "PROPOSTA_FINANCEIRA",
        entityId: input.proposalId,
        actorUserId: user.id,
        familyId: proposal.familyId,
      });
      return { success: true };
    }),
  counterProposal: protectedProcedure
    .input(counterProposalSchema)
    .mutation(async ({ ctx, input }) => {
      const proposal = await getProposalRecord(input.proposalId);
      if (!proposal) throw notFound("Proposta financeira não encontrada.");
      const user = await assertFamilyAccess(ctx, proposal.familyId);
      await submitCounterProposalRecord(input);
      await recordAudit({
        action: "CONTRAPROPOSTA_ENVIADA",
        entityType: "PROPOSTA_FINANCEIRA",
        entityId: input.proposalId,
        actorUserId: user.id,
        familyId: proposal.familyId,
        metadata: {
          counterProposalValue: input.counterProposalValue,
          notes: input.counterProposalNotes,
        },
      });
      return { success: true };
    }),
};
