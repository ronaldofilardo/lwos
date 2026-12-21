import { useState } from "react";
import { DollarSign } from "lucide-react";
import { toast } from "sonner";
import { Permission, userHasPermission } from "@shared/domain/permissions";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import type { ProposalActionHandlers } from "./common/ProposalActions";
import { ProposalCard } from "./common/ProposalCard";
import { ProposalForm } from "./common/ProposalForm";

export function FinancialProposalPanel({ familyId }: { familyId: string }) {
  const { user } = useAuth();
  const trpcUtils = trpc.useUtils();
  const canCreate = userHasPermission(user, Permission.PROPOSAL_CREATE);
  const canUpdate = userHasPermission(user, Permission.PROPOSAL_UPDATE);
  const canRemove = userHasPermission(user, Permission.PROPOSAL_REMOVE);
  const canReviewCounter = userHasPermission(user, Permission.PROPOSAL_REVIEW_COUNTER);
  const isClient = user?.role === "CLIENTE";

  const listQuery = trpc.proposals.list.useQuery({ familyId });
  const [editingId, setEditingId] = useState<string | null>(null);

  const onMutationError = (error: unknown) => toast.error(errorMessage(error as never));
  const invalidateList = () => trpcUtils.proposals.list.invalidate({ familyId });

  const acceptMutation = trpc.proposals.accept.useMutation({
    onSuccess: () => { invalidateList(); toast.success("Proposta aceita."); }, onError: onMutationError,
  });
  const declineMutation = trpc.proposals.decline.useMutation({
    onSuccess: () => { invalidateList(); toast.success("Proposta recusada."); }, onError: onMutationError,
  });
  const counterMutation = trpc.proposals.counterProposal.useMutation({
    onSuccess: () => { invalidateList(); toast.success("Contraproposta enviada."); }, onError: onMutationError,
  });
  const reviewMutation = trpc.proposals.reviewCounterProposal.useMutation({
    onSuccess: () => { invalidateList(); toast.success("Contraproposta avaliada."); }, onError: onMutationError,
  });
  const reopenMutation = trpc.proposals.reopen.useMutation({
    onSuccess: () => { invalidateList(); toast.success("Negociação reaberta."); }, onError: onMutationError,
  });
  const updateMutation = trpc.proposals.update.useMutation({
    onSuccess: () => { invalidateList(); setEditingId(null); toast.success("Proposta atualizada."); }, onError: onMutationError,
  });
  const removeMutation = trpc.proposals.remove.useMutation({
    onSuccess: () => { invalidateList(); toast.success("Proposta excluída."); }, onError: onMutationError,
  });

  const isBusy =
    acceptMutation.isPending || declineMutation.isPending || counterMutation.isPending ||
    reviewMutation.isPending || reopenMutation.isPending || updateMutation.isPending || removeMutation.isPending;

  const actionHandlers: ProposalActionHandlers = {
    onAccept: proposalId => acceptMutation.mutate({ proposalId }),
    onDecline: proposalId => declineMutation.mutate({ proposalId }),
    onCounterProposal: (proposalId, value, notes) =>
      counterMutation.mutate({ proposalId, counterProposalValue: value, counterProposalNotes: notes }),
    onReviewCounter: (proposalId, decision) =>
      reviewMutation.mutate({ proposalId, decision }),
    onReopen: proposalId => reopenMutation.mutate({ proposalId }),
  };

  const proposalRows = listQuery.data ?? [];

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
          <DollarSign className="size-5" />
        </div>
        <div>
          <h2 className="font-display text-2xl text-lucathi-navy">Proposta Financeira &amp; Honorários</h2>
          <p className="text-sm text-lucathi-gray">Escopo, valores, aceite, contraproposta e revisão do sócio.</p>
        </div>
      </div>

      {canCreate ? <ProposalForm familyId={familyId} onCreated={invalidateList} /> : null}

      <div className="mt-5 space-y-4">
        {listQuery.isLoading ? (
          <p className="py-4 text-center text-sm text-lucathi-gray">Carregando propostas…</p>
        ) : listQuery.isError ? (
          <p className="py-4 text-center text-sm text-destructive">{errorMessage(listQuery.error)}</p>
        ) : proposalRows.length === 0 ? (
          <p className="py-4 text-center text-sm text-lucathi-gray">Nenhuma proposta registrada.</p>
        ) : (
          proposalRows.map(proposal => (
            <ProposalCard
              key={proposal.id}
              proposal={proposal}
              isClient={isClient}
              canUpdate={canUpdate}
              canRemove={canRemove}
              canReviewCounter={canReviewCounter}
              isEditing={editingId === proposal.id}
              isBusy={isBusy}
              onStartEdit={() => setEditingId(proposal.id)}
              onCancelEdit={() => setEditingId(null)}
              onSaveEdit={(proposalId, scopeDescription, proposedValue) =>
                updateMutation.mutate({ proposalId, scopeDescription, proposedValue })
              }
              onRemove={proposalId => removeMutation.mutate({ proposalId })}
              actionHandlers={actionHandlers}
            />
          ))
        )}
      </div>
    </section>
  );
}
