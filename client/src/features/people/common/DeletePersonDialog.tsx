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
import type { PersonRow } from "./PersonRow";

interface DeletePersonDialogProps {
  person: PersonRow | null;
  onClose: () => void;
  onConfirm: (personId: string) => Promise<unknown> | void;
  removing: boolean;
}

export function DeletePersonDialog({
  person,
  onClose,
  onConfirm,
  removing,
}: DeletePersonDialogProps) {
  if (!person) return null;

  const confirmRemoval = async () => {
    try {
      await onConfirm(person.id);
      onClose();
    } catch {
      // Toast de erro já exibido pela mutation em usePeople.
    }
  };

  return (
    <AlertDialog open onOpenChange={open => { if (!open && !removing) onClose(); }}>
      <AlertDialogContent className="sm:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle className="font-display text-xl text-lucathi-navy">
            Excluir {person.fullName}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            A pessoa será removida do projeto. Os documentos e arquivos já enviados
            serão arquivados — nada é apagado do disco. A exclusão é registrada em auditoria.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <p className="text-sm text-lucathi-gray">
          Exclusão bloqueada se a pessoa for titular, tiver dependentes na árvore,
          titularidade de imóvel, participação em sociedade ou for responsável por ativos.
        </p>
        <AlertDialogFooter className="gap-2">
          <AlertDialogCancel onClick={onClose} disabled={removing}>
            Cancelar
          </AlertDialogCancel>
          <Button variant="destructive" disabled={removing} aria-busy={removing} onClick={confirmRemoval}>
            {removing ? "Excluindo…" : "Excluir"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
