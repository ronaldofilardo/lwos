import { useState } from "react";
import { CheckCircle2, MessageSquare, RotateCcw, XCircle } from "lucide-react";
import { parseNumeroPtBR } from "@shared/validation/dinheiro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export type ProposalActionHandlers = {
  onAccept: (proposalId: string) => void;
  onDecline: (proposalId: string) => void;
  onCounterProposal: (proposalId: string, value: number, notes: string) => void;
  onReviewCounter: (proposalId: string, decision: "ACEITAR" | "RECUSAR") => void;
  onReopen: (proposalId: string) => void;
};

type ProposalActionsProps = {
  proposalId: string;
  status: string;
  isClient: boolean;
  canUpdate: boolean;
  canReviewCounter: boolean;
  isBusy: boolean;
  handlers: ProposalActionHandlers;
};

export function ProposalActions({
  proposalId, status, isClient, canUpdate, canReviewCounter, isBusy, handlers,
}: ProposalActionsProps) {
  const [counterOpen, setCounterOpen] = useState(false);
  const [counterRawValue, setCounterRawValue] = useState("");
  const [counterNotes, setCounterNotes] = useState("");
  const [counterError, setCounterError] = useState<string | null>(null);

  const submitCounter = () => {
    const parsedValue = parseNumeroPtBR(counterRawValue);
    if (parsedValue === null || parsedValue <= 0) {
      setCounterError("Informe um valor positivo para a contraproposta.");
      return;
    }
    if (counterNotes.trim().length < 3) {
      setCounterError("Informe a justificativa (mínimo 3 caracteres).");
      return;
    }
    setCounterError(null);
    handlers.onCounterProposal(proposalId, parsedValue, counterNotes.trim());
    setCounterOpen(false);
    setCounterRawValue("");
    setCounterNotes("");
  };

  if (status === "ENVIADA" && isClient) {
    return (
      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button size="sm" disabled={isBusy} onClick={() => handlers.onAccept(proposalId)}>
            <CheckCircle2 className="mr-1 size-3.5" /> Aceitar proposta
          </Button>
          <Button size="sm" variant="outline" disabled={isBusy} onClick={() => setCounterOpen(prev => !prev)}>
            <MessageSquare className="mr-1 size-3.5" /> Contrapropor
          </Button>
          <Button size="sm" variant="outline" disabled={isBusy} className="text-status-danger-text" onClick={() => handlers.onDecline(proposalId)}>
            <XCircle className="mr-1 size-3.5" /> Recusar proposta
          </Button>
        </div>
        {counterOpen ? (
          <div className="flex flex-wrap items-start gap-2 rounded-lg border border-lucathi-line bg-card p-3">
            <Input inputMode="decimal" value={counterRawValue} onChange={event => setCounterRawValue(event.target.value)} placeholder="Ex.: 12.000,00" className="w-40 text-sm" />
            <Textarea value={counterNotes} onChange={event => setCounterNotes(event.target.value)} placeholder="Justificativa da contraproposta" rows={2} className="min-w-60 flex-1 text-sm" />
            <Button size="sm" disabled={isBusy} onClick={submitCounter}>Enviar</Button>
            {counterError ? <p className="w-full text-xs text-status-danger-text">{counterError}</p> : null}
          </div>
        ) : null}
      </div>
    );
  }

  if (status === "CONTRAPROPOSTA_RECEBIDA" && canReviewCounter) {
    return (
      <div className="flex flex-wrap gap-2">
        <Button size="sm" disabled={isBusy} className="bg-status-success-bg text-status-success-text hover:bg-status-success-bg/80" onClick={() => handlers.onReviewCounter(proposalId, "ACEITAR")}>
          <CheckCircle2 className="mr-1 size-3.5" /> Aceitar contraproposta
        </Button>
        <Button size="sm" variant="outline" disabled={isBusy} className="bg-status-danger-bg text-status-danger-text hover:bg-status-danger-bg/80" onClick={() => handlers.onReviewCounter(proposalId, "RECUSAR")}>
          <XCircle className="mr-1 size-3.5" /> Recusar contraproposta
        </Button>
      </div>
    );
  }

  if ((status === "ACEITA" || status === "RECUSADA") && canUpdate) {
    return (
      <Button size="sm" variant="outline" disabled={isBusy} onClick={() => handlers.onReopen(proposalId)}>
        <RotateCcw className="mr-1 size-3.5" /> Reabrir negociação
      </Button>
    );
  }

  return null;
}
