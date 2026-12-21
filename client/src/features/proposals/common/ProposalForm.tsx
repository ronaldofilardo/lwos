import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { parseNumeroPtBR } from "@shared/validation/dinheiro";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { errorMessage } from "@/lib/trpcError";

interface ProposalFormProps {
  familyId: string;
  onCreated: () => void;
}

export function ProposalForm({ familyId, onCreated }: ProposalFormProps) {
  const trpcUtils = trpc.useUtils();
  const [scopeDescription, setScopeDescription] = useState("");
  const [proposedValue, setProposedValue] = useState("");

  const create = trpc.proposals.create.useMutation({
    onSuccess: () => {
      trpcUtils.proposals.list.invalidate({ familyId });
      toast.success("Proposta registrada.");
      setScopeDescription("");
      setProposedValue("");
      onCreated?.();
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const parsedValue = parseNumeroPtBR(proposedValue);
  const canSubmit = scopeDescription.trim().length > 0 && parsedValue !== null && parsedValue > 0 && !create.isPending;

  const submitProposal = () => {
    if (parsedValue === null || parsedValue <= 0) {
      toast.error("Informe um valor válido maior que zero.");
      return;
    }
    create.mutate({ familyId, scopeDescription: scopeDescription.trim(), proposedValue: parsedValue });
  };

  return (
    <div className="mt-5 rounded-xl border border-dashed border-lucathi-line p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-lucathi-gray font-subtitle">
        Nova Proposta Comercial / Aditivo
      </p>
      <div className="mt-3 space-y-3">
        <Textarea
          value={scopeDescription}
          onChange={event => setScopeDescription(event.target.value)}
          placeholder="Descrição do escopo de trabalho (ex: Planejamento sucessório completo, estruturação de Holding Familiar, elaboração de acordo de sócios e doações com reserva de usufruto)..."
          className="text-sm"
          rows={3}
        />
        <div className="flex flex-wrap items-center gap-3">
          <Input
            inputMode="decimal"
            value={proposedValue}
            onChange={event => setProposedValue(event.target.value)}
            placeholder="Valor dos honorários (R$)"
            className="max-w-xs"
          />
          <Button disabled={!canSubmit} onClick={submitProposal}>
            Registrar Proposta
          </Button>
        </div>
      </div>
    </div>
  );
}