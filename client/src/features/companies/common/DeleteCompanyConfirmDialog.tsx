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

interface DeleteCompanyConfirmDialogProps {
  company: { id: string; legalName: string; propertyCount: number } | null;
  familyId: string;
  onClose: () => void;
  onConfirm: (company: { id: string; legalName: string; propertyCount: number }) => void;
  isPending: boolean;
}

export function DeleteCompanyConfirmDialog({
  company,
  onClose,
  onConfirm,
  isPending,
}: DeleteCompanyConfirmDialogProps) {
  if (!company) return null;

  const propertyLabel =
    company.propertyCount === 1
      ? "1 imóvel vinculado, ele permanecerá"
      : `${company.propertyCount} imóveis vinculados, eles permanecerão`;

  return (
    <AlertDialog open onOpenChange={value => { if (!value && !isPending) onClose(); }}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-xl text-lucathi-navy">Excluir sociedade?</AlertDialogTitle>
          <AlertDialogDescription>
            A sociedade &ldquo;{company.legalName}&rdquo; será removida.
            {company.propertyCount > 0
              ? ` Como há ${propertyLabel} no projeto, sem sociedade associada.`
              : ""}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel disabled={isPending} onClick={onClose}>Cancelar</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={isPending}
            aria-busy={isPending}
            onClick={() => onConfirm(company)}
          >
            {isPending ? "Excluindo…" : "Excluir"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
