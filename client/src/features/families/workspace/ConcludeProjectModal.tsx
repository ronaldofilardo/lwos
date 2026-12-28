"use client";

import { useId, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { errorMessage } from "@/lib/trpcError";

interface Props {
  familyId: string;
  blockers: string[];
  redCertidoes: string[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ConcludeProjectModal({ familyId, blockers, redCertidoes, open, onOpenChange }: Props) {
  const justificationId = useId();
  const [justification, setJustification] = useState("");
  const trpcUtils = trpc.useUtils();
  const conclude = trpc.families.updateStatus.useMutation({
    onSuccess: () => {
      trpcUtils.families.list.invalidate();
      trpcUtils.families.get.invalidate({ familyId });
      trpcUtils.certidoes.summary.invalidate({ familyId });
      setJustification("");
      onOpenChange(false);
      toast.success("Projeto concluído.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const closeModal = () => {
    if (conclude.isPending) return;
    setJustification("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={nextOpen => { if (!nextOpen) closeModal(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-lucathi-navy">Concluir projeto</DialogTitle>
          <DialogDescription className="text-sm text-lucathi-gray">
            O projeto só vai para «Concluído» sem gravame pendente e com as certidões em vermelho justificadas.
          </DialogDescription>
        </DialogHeader>
        {blockers.length ? (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-status-warning-text">{blockers.map(blocker => <li key={blocker}>{blocker}</li>)}</ul>
        ) : (
          <p className="mt-3 text-sm text-status-success-text">Nenhum bloqueio encontrado.</p>
        )}
        {redCertidoes.length ? (
          <label htmlFor={justificationId} className="mt-4 block">
            <span className="text-xs font-medium text-lucathi-gray">Justificativa para as certidões em vermelho (obrigatória)</span>
            <Textarea id={justificationId} className="mt-1 w-full rounded-xl border border-lucathi-line px-3 py-2 text-sm" rows={3} value={justification} onChange={event => setJustification(event.target.value)} placeholder="Explique por que as certidões em vermelho podem ser aceitas neste projeto." />
          </label>
        ) : null}
        <DialogFooter className="mt-4 gap-2">
          <Button variant="outline" disabled={conclude.isPending} onClick={closeModal}>
            <X className="mr-1 size-3.5" aria-hidden="true" /> Cancelar
          </Button>
          <Button
            disabled={conclude.isPending || (redCertidoes.length > 0 && !justification.trim())}
            aria-busy={conclude.isPending}
            onClick={() => conclude.mutate({ familyId, status: "CONCLUIDO", justification: justification.trim() || undefined })}
          >
            <CheckCircle2 className="mr-1 size-3.5" aria-hidden="true" />
            {conclude.isPending ? "Concluindo…" : "Confirmar conclusão"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
