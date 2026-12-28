import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
    <AlertDialog open={open} onOpenChange={nextOpen => { if (!nextOpen && !isPending) onClose(); }}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-xl text-lucathi-navy">
            Excluir imóvel?
          </AlertDialogTitle>
          <AlertDialogDescription>
            O imóvel &ldquo;{propertyDescription}&rdquo; será removido. Os documentos
            enviados permanecem arquivados — nada é apagado do disco.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel disabled={isPending} onClick={onClose}>
            Cancelar
          </AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={isPending}
            aria-busy={isPending}
            onClick={onConfirm}
          >
            {isPending ? "Excluindo…" : "Confirmar exclusão"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
