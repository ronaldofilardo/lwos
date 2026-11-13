import { CheckCircle2, MessageSquare, XCircle, Handshake, Pencil, Trash2, BadgeCheck, AlertTriangle, X, DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { errorMessage } from "@/lib/trpcError";
import { StatusBadge } from "./StatusBadge";

type Proposal = {
  id: string;
  scopeDescription: string;
  proposedValue: string | number;
  counterProposalValue: string | number | null;
  counterProposalNotes: string | null;
  status: string;
  acceptedAt: string | Date | null;
  createdAt: string | Date;
};

interface ProposalCardProps {
  prop: Proposal;
  isTeamFlag: boolean;
  editing: { id: string; scope: string; value: string } | null;
  setEditing: (value: { id: string; scope: string; value: string } | null) => void;
  deleting: string | null;
  setDeleting: (value: string | null) => void;
  update: any;
  remove: any;
}

export function ProposalCard({
  prop,
  isTeamFlag,
  editing,
  setEditing,
  deleting,
  setDeleting,
  update,
  remove,
}: ProposalCardProps) {
  const isPending = prop.status === "ENVIADA" || prop.status === "RASCUNHO";
  const isCounter = prop.status === "CONTRAPROPOSTA_RECEBIDA";
  const isAccepted = prop.status === "ACEITA";

  return (
    <article key={prop.id} className="rounded-xl border border-lucathi-line bg-lucathi-mist/40 p-4 transition-all">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-lucathi-line/60 pb-3">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-lucathi-navy">Proposta de Honorários</span>
          <StatusBadge status={prop.status} />
        </div>
        <span className="text-xs text-lucathi-gray">Cadastrada em {new Date(prop.createdAt).toLocaleDateString("pt-BR")}</span>
      </header>

      <div className="mt-3 space-y-2 text-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-lucathi-gray font-subtitle">Escopo de Trabalho</p>
          <p className="mt-1 whitespace-pre-wrap text-lucathi-navy">{prop.scopeDescription}</p>
        </div>

        <div className="mt-3 flex flex-wrap items-baseline gap-6">
          <div>
            <p className="text-xs text-lucathi-gray">Valor da Proposta</p>
            <p className="text-xl font-bold text-lucathi-navy">R$ {Number(prop.proposedValue).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
          </div>

          {prop.counterProposalValue ? (
            <div>
              <p className="text-xs uppercase text-status-warning-text">Contraproposta do Cliente</p>
              <p className="text-xl font-bold text-status-warning-text">R$ {Number(prop.counterProposalValue).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
              {prop.counterProposalNotes ? <p className="mt-0.5 text-xs text-status-warning-text/80 italic">“{prop.counterProposalNotes}”</p> : null}
            </div>
          ) : null}
        </div>

        {isAccepted && (
          <div className="mt-3 rounded-xl border border-status-success-border bg-status-success-bg/60 p-3 space-y-2">
            <p className="text-xs font-semibold text-status-success-text"><BadgeCheck className="size-4 shrink-0 text-status-success-text" /> Proposta aceita pelo cliente</p>
            {prop.acceptedAt && <p className="text-xs text-status-success-text">Aceita em {new Date(prop.acceptedAt).toLocaleDateString("pt-BR")}</p>}
            <Button size="sm" className="bg-status-success-bg text-status-success-text hover:bg-status-success-bg/80" onClick={() => update.mutate({ proposalId: prop.id, status: "ENVIADA" })}>
              <MessageSquare className="mr-1 size-3" /> Reabrir negociação
            </Button>
          </div>
        )}

        {isCounter && (
          <div className="mt-3 rounded-xl border border-status-warning-border bg-status-warning-bg/60 p-3 space-y-2">
            <p className="text-xs font-semibold text-status-warning-text"><MessageSquare className="size-3.5" /> Contraproposta recebida</p>
            <p className="text-sm font-bold text-status-warning-text">R$ {Number(prop.counterProposalValue).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</p>
            {prop.counterProposalNotes ? <p className="mt-0.5 text-xs text-status-warning-text/80 italic">“{prop.counterProposalNotes}”</p> : null}
            <div className="mt-3 flex gap-2">
              <Button size="sm" onClick={() => update.mutate({ proposalId: prop.id, status: "ACEITA" })} className="bg-status-success-bg text-status-success-text hover:bg-status-success-bg/80"><CheckCircle2 className="mr-1 size-3" /> Aceitar contraproposta</Button>
              <Button size="sm" variant="outline" onClick={() => update.mutate({ proposalId: prop.id, status: "RECUSADA" })} className="bg-status-danger-bg text-status-danger-text hover:bg-status-danger-bg/80"><XCircle className="mr-1 size-3" /> Recusar</Button>
            </div>
          </div>
        )}

        {isPending && (
          <div className="mt-4 rounded-xl border border-status-warning-border bg-status-warning-bg/80 p-3">
            <p className="text-xs font-semibold text-status-warning-text"><AlertTriangle className="size-3.5" /> Aguardando aceite do cliente</p>
            <p className="mt-1 text-xs text-status-warning-text">Envie o link da proposta ao cliente para que ele possa aceitar ou contrapropor.</p>
            <Button size="sm" variant="outline" className="mt-2 bg-card text-lucathi-navy hover:bg-lucathi-mist" onClick={() => update.mutate({ proposalId: prop.id, status: "RECUSADA" })}><X className="mr-1 size-3" /> Marcar como recusada</Button>
          </div>
        )}

        {prop.status === "RECUSADA" && (
          <div className="mt-4 rounded-xl border border-status-danger-border bg-status-danger-bg/80 p-3">
            <p className="text-xs font-semibold text-status-danger-text"><AlertTriangle className="size-3.5" /> Proposta recusada pelo cliente</p>
            <p className="mt-1 text-xs text-status-danger-text">O cliente não aceitou a proposta. Pode-se registrar uma nova ou reabrir a negociação.</p>
            <Button size="sm" variant="outline" className="mt-2 bg-card text-lucathi-navy hover:bg-lucathi-mist" onClick={() => update.mutate({ proposalId: prop.id, status: "ENVIADA" })}><MessageSquare className="mr-1 size-3" /> Reabrir negociação</Button>
          </div>
        )}

        <div className="mt-3 flex flex-wrap items-baseline gap-6">
          {editing?.id === prop.id ? (
            <>
              <Textarea value={editing.scope} onChange={e => setEditing({ ...editing, scope: e.target.value })} className="w-64 text-sm" rows={2} placeholder="Editar escopo" />
              <Input inputMode="decimal" value={editing.value} onChange={e => setEditing({ ...editing, value: e.target.value })} placeholder="Novo valor" className="w-36 text-sm" />
              <Button size="sm" onClick={() => { if (editing) { update.mutate({ proposalId: editing.id, scopeDescription: editing.scope, proposedValue: Number(editing.value) }); setEditing(null); } }} disabled={update.isPending}>Salvar</Button>
              <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>Cancelar</Button>
            </>
          ) : (
            <>
              {isTeamFlag && (
                <Button variant="ghost" size="sm" className="text-lucathi-gray" onClick={() => setEditing({ id: prop.id, scope: prop.scopeDescription, value: String(prop.proposedValue) })}><Pencil className="mr-1 size-3" /> Editar</Button>
              )}
              {isTeamFlag && (
                <Button variant="ghost" size="sm" className="text-status-danger-text hover:text-status-danger-text/80" onClick={() => setDeleting(prop.id)}><Trash2 className="mr-1 size-3" /> Excluir</Button>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}