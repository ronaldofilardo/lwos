import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { PersonRow } from "./PersonRow";

interface DeletePersonDialogProps {
  person: PersonRow | null;
  onClose: () => void;
  onConfirm: (personId: string) => void;
  removing: boolean;
}

export function DeletePersonDialog({
  person,
  onClose,
  onConfirm,
  removing,
}: DeletePersonDialogProps) {
  if (!person) return null;

  return (
    <Dialog open onOpenChange={o => !o && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Excluir {person.fullName}?</DialogTitle>
          <DialogDescription>
            A pessoa será removida do projeto. Os documentos e arquivos já
            enviados serão arquivados — nada é apagado do disco. A exclusão é
            registrada em auditoria.
          </DialogDescription>
        </DialogHeader>
        <p className="text-sm text-lucathi-gray">
          Exclusão bloqueada se a pessoa for titular, tiver dependentes na
          árvore, titularidade de imóvel, participação em sociedade ou for
          responsável por ativos.
        </p>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose} disabled={removing}>Cancelar</Button>
          <Button variant="destructive" disabled={removing} onClick={() => { onConfirm(person.id); onClose(); }}>
            Excluir
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}