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
import type { AssetRow } from "./AssetFormModal";

interface DeleteAssetConfirmDialogProps {
  asset: AssetRow | null;
  familyId: string;
  onClose: () => void;
  onConfirm: (asset: AssetRow) => void;
  isPending: boolean;
}

export function DeleteAssetConfirmDialog({
  asset,
  onClose,
  onConfirm,
  isPending,
}: DeleteAssetConfirmDialogProps) {
  if (!asset) return null;

  return (
    <AlertDialog open onOpenChange={value => { if (!value && !isPending) onClose(); }}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-xl text-lucathi-navy">Excluir ativo?</AlertDialogTitle>
          <AlertDialogDescription>
            O ativo &ldquo;{asset.description}&rdquo; será removido e seus documentos
            arquivados como dispensados. Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel disabled={isPending} onClick={onClose}>Cancelar</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={isPending}
            aria-busy={isPending}
            onClick={() => onConfirm(asset)}
          >
            {isPending ? "Excluindo…" : "Excluir"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
