import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatTimestampDateBR } from "@shared/validation/datas";
import { formatBRL as formatCurrencyBRL } from "@shared/validation/dinheiro";
import { ProposalActions, type ProposalActionHandlers } from "./ProposalActions";
import { ProposalEditInline } from "./ProposalEditInline";
import { StatusBadge } from "./StatusBadge";

export type ProposalRecord = {
  id: string; scopeDescription: string; proposedValue: string | number;
  counterProposalValue: string | number | null; counterProposalNotes: string | null;
  status: string; acceptedAt: string | Date | null; createdAt: string | Date;
};

type ProposalCardProps = {
  proposal: ProposalRecord; isClient: boolean; canUpdate: boolean;
  canRemove: boolean; canReviewCounter: boolean; isEditing: boolean; isBusy: boolean;
  onStartEdit: () => void; onCancelEdit: () => void;
  onSaveEdit: (proposalId: string, scopeDescription: string, proposedValue: number) => void;
  onRemove: (proposalId: string) => void; actionHandlers: ProposalActionHandlers;
};

const formatBRL = (value: string | number) => formatCurrencyBRL(Number(value));

export function ProposalCard({
  proposal, isClient, canUpdate, canRemove, canReviewCounter,
  isEditing, isBusy, onStartEdit, onCancelEdit, onSaveEdit, onRemove, actionHandlers,
}: ProposalCardProps) {
  const canInlineEdit = canUpdate && (proposal.status === "RASCUNHO" || proposal.status === "ENVIADA");
  return (
    <article className="rounded-xl border border-lucathi-line bg-lucathi-mist/40 p-4 space-y-3">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-lucathi-line/60 pb-3">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-lucathi-navy">Proposta de Honorários</span>
          <StatusBadge status={proposal.status} />
        </div>
        <span className="text-xs text-lucathi-gray">
          Cadastrada em {formatTimestampDateBR(proposal.createdAt)}
        </span>
      </header>
      <div className="space-y-2 text-sm">
        <p className="text-xs font-semibold uppercase tracking-wider text-lucathi-gray">Escopo de Trabalho</p>
        <p className="whitespace-pre-wrap text-lucathi-navy">{proposal.scopeDescription}</p>
        <div className="flex flex-wrap items-baseline gap-6 pt-1">
          <div>
            <p className="text-xs text-lucathi-gray">Valor da Proposta</p>
            <p className="text-xl font-bold text-lucathi-navy">{formatBRL(proposal.proposedValue)}</p>
          </div>
          {proposal.counterProposalValue && (
            <div>
              <p className="text-xs uppercase text-status-warning-text">Contraproposta do Cliente</p>
              <p className="text-xl font-bold text-status-warning-text">{formatBRL(proposal.counterProposalValue)}</p>
              {proposal.counterProposalNotes && (
                <p className="text-xs italic text-status-warning-text/80">&ldquo;{proposal.counterProposalNotes}&rdquo;</p>
              )}
            </div>
          )}
        </div>
      </div>
      <ProposalActions
        proposalId={proposal.id} status={proposal.status} isClient={isClient}
        canUpdate={canUpdate} canReviewCounter={canReviewCounter} isBusy={isBusy} handlers={actionHandlers}
      />
      {isEditing ? (
        <ProposalEditInline
          initialScope={proposal.scopeDescription} initialValue={String(proposal.proposedValue)}
          isPending={isBusy} onSave={(scope, value) => onSaveEdit(proposal.id, scope, value)} onCancel={onCancelEdit}
        />
      ) : (
        <div className="flex flex-wrap gap-2">
          {canInlineEdit && (
            <Button variant="ghost" size="sm" disabled={isBusy} className="text-lucathi-gray" onClick={onStartEdit}>
              <Pencil className="mr-1 size-3" /> Editar
            </Button>
          )}
          {canRemove && (
            <Button variant="ghost" size="sm" disabled={isBusy} className="text-status-danger-text" onClick={() => onRemove(proposal.id)}>
              <Trash2 className="mr-1 size-3" /> Excluir
            </Button>
          )}
        </div>
      )}
    </article>
  );
}
