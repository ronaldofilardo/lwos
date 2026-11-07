import { Button } from "@/components/ui/button";

interface DeleteConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  propertyDescription: string;
  isPending: boolean;
}

export function DeleteConfirmDialog({
  open,
  onClose,
  onConfirm,
  propertyDescription,
  isPending,
}: DeleteConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="rounded-lg border border-status-danger-border bg-status-danger-bg p-3 text-xs">
      <p className="font-semibold text-status-danger-text">
        Excluir o imóvel «{propertyDescription}»? Documentos enviados permanecem arquivados (nada é apagado do disco).
      </p>
      <div className="mt-2 flex gap-2">
        <Button size="sm" variant="outline" onClick={onClose} disabled={isPending}>Cancelar</Button>
        <Button size="sm" onClick={onConfirm} disabled={isPending}>Confirmar exclusão</Button>
      </div>
    </div>
  );
}