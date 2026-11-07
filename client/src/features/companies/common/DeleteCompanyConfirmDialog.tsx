import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface DeleteCompanyConfirmDialogProps {
  company: { id: string; legalName: string; propertyCount: number } | null;
  familyId: string;
  onClose: () => void;
  onConfirm: (company: { id: string; legalName: string; propertyCount: number }) => void;
  isPending: boolean;
}

export function DeleteCompanyConfirmDialog({
  company,
  familyId,
  onClose,
  onConfirm,
  isPending,
}: DeleteCompanyConfirmDialogProps) {
  if (!company) return null;

  return (
    <Dialog open onOpenChange={value => { if (!value) onClose(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lucathi-navy">Excluir sociedade?</DialogTitle>
          <DialogDescription>
            A sociedade "{company.legalName}" será removida. Se houver
            {company.propertyCount} imóvel(is) vinculado(s), eles
            permanecerão no projeto, mas sem sociedade associada.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button
            variant="destructive"
            disabled={isPending}
            onClick={() => onConfirm(company)}
          >
            {isPending ? "Excluindo…" : "Excluir"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}