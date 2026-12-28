import { Ban, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function DocumentReviewControls({
  busy, disabled, needsValidation, reason, setReason, onReview, onToggleDispense,
}: {
  busy: boolean;
  disabled?: boolean;
  needsValidation: boolean;
  reason: string;
  setReason: (value: string) => void;
  onReview: (status: "VALIDADO" | "REJEITADO" | "NAO_POSSUI", reason?: string) => Promise<unknown>;
  onToggleDispense: () => void;
}) {
  const blocked = busy || !needsValidation || disabled;
  return (
    <>
      <Button size="sm" disabled={blocked} onClick={() => onReview("VALIDADO")} className="bg-status-success-bg text-status-success-text hover:bg-status-success-bg/80">
        <Check className="mr-1 size-3" /> Validar
      </Button>
      <Input value={reason} onChange={event => setReason(event.target.value)} placeholder="Motivo da rejeição" disabled={!needsValidation || disabled} className="h-8 w-36 px-2 text-xs" />
      <Button size="sm" variant="destructive" disabled={blocked || reason.trim().length < 3} onClick={() => onReview("REJEITADO", reason)}>
        <X className="mr-1 size-3" /> Rejeitar
      </Button>
      <Button size="sm" variant="outline" className="border-status-neutral-border text-status-neutral-text hover:bg-status-neutral-bg" disabled={busy || disabled} onClick={onToggleDispense}>
        <Ban className="mr-1 size-3" /> Dispensar
      </Button>
      <Button size="sm" variant="outline" className="border-status-neutral-border text-status-neutral-text hover:bg-status-neutral-bg" disabled={busy || disabled} onClick={() => onReview("NAO_POSSUI")}>
        Não possui
      </Button>
    </>
  );
}
