import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
  familyId,
  onClose,
  onConfirm,
  isPending,
}: DeleteAssetConfirmDialogProps) {
  if (!asset) return null;

  return (
    <Dialog open onOpenChange={value => { if (!value) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lucathi-navy">Excluir ativo?</DialogTitle>
          <DialogDescription>
            O ativo "{asset.description}" será removido e seus documentos
            arquivados como dispensados. Esta ação não desfaz.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button variant="destructive" disabled={isPending} onClick={() => onConfirm(asset)}>
            {isPending ? "Excluindo…" : "Excluir"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}