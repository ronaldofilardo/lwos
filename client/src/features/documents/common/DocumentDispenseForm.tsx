import { Ban } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DocumentDispenseForm({
  dispenseReason, setDispenseReason, busy, disabled, onConfirm, onCancel,
}: {
  dispenseReason: string;
  setDispenseReason: (value: string) => void;
  busy: boolean;
  disabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2">
      <Input
        value={dispenseReason}
        onChange={event => setDispenseReason(event.target.value)}
        onKeyDown={event => {
          if (event.key === "Enter") onConfirm();
          if (event.key === "Escape") onCancel();
        }}
        placeholder="Justificativa da dispensa (mín. 3 caracteres)"
        maxLength={1000}
        aria-label="Justificativa da dispensa"
        className="h-8 w-72 px-2 text-xs"
      />
      <Button
        size="sm"
        disabled={busy || disabled || dispenseReason.trim().length < 3}
        onClick={onConfirm}
        className="bg-status-neutral-bg text-status-neutral-text hover:bg-status-neutral-bg/80"
      >
        <Ban className="mr-1 size-3" /> Confirmar dispensa
      </Button>
      <Button size="sm" variant="ghost" onClick={onCancel}>Cancelar</Button>
    </div>
  );
}
