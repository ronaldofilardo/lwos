import { useState } from "react";
import { parseNumeroPtBR } from "@shared/validation/dinheiro";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type ProposalEditInlineProps = {
  initialScope: string;
  initialValue: string;
  isPending: boolean;
  onSave: (scopeDescription: string, proposedValue: number) => void;
  onCancel: () => void;
};

export function ProposalEditInline({
  initialScope,
  initialValue,
  isPending,
  onSave,
  onCancel,
}: ProposalEditInlineProps) {
  const [scope, setScope] = useState(initialScope);
  const [rawValue, setRawValue] = useState(initialValue);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const submitEdit = () => {
    const parsedValue = parseNumeroPtBR(rawValue);
    if (scope.trim().length < 10) {
      setErrorMessage("Escopo mínimo de 10 caracteres.");
      return;
    }
    if (parsedValue === null || parsedValue <= 0) {
      setErrorMessage("Informe um valor positivo válido.");
      return;
    }
    setErrorMessage(null);
    onSave(scope.trim(), parsedValue);
  };

  return (
    <div className="flex flex-wrap items-start gap-3">
      <Textarea
        value={scope}
        onChange={event => setScope(event.target.value)}
        className="w-64 text-sm"
        rows={2}
        placeholder="Editar escopo"
      />
      <Input
        inputMode="decimal"
        value={rawValue}
        onChange={event => setRawValue(event.target.value)}
        placeholder="Ex.: 15.000,00"
        className="w-36 text-sm"
      />
      <div className="flex gap-2">
        <Button size="sm" disabled={isPending} onClick={submitEdit}>
          Salvar
        </Button>
        <Button size="sm" variant="ghost" disabled={isPending} onClick={onCancel}>
          Cancelar
        </Button>
      </div>
      {errorMessage ? (
        <p className="w-full text-xs text-status-danger-text">{errorMessage}</p>
      ) : null}
    </div>
  );
}
