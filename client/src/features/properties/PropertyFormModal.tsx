import { useState } from "react";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PropertyFormFields } from "./PropertyFormFields";
import { buildPropertyPayload, validatePropertyValues } from "./propertyFormRules";
import { emptyPropertyValues, type PropertyFormValues } from "./propertyFormValues";

export { toPropertyFormValues } from "./propertyFormValues";
export type { PropertyFormValues } from "./propertyFormValues";

export function PropertyFormModal({
  title, initial, familyId, submitLabel, onSubmit, onClose, isPending,
}: {
  title: string; initial?: PropertyFormValues; familyId: string; submitLabel: string;
  onSubmit: (payload: ReturnType<typeof buildPropertyPayload>) => void;
  onClose: () => void; isPending?: boolean;
}) {
  const [values, setValues] = useState<PropertyFormValues>(initial ?? emptyPropertyValues);
  const [isDirty, setIsDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const requestClose = () => {
    if (isPending) return;
    if (isDirty) { setConfirmOpen(true); return; }
    onClose();
  };

  const submit = () => {
    const validation = validatePropertyValues(values);
    if (validation) { setError(validation); return; }
    setError(null);
    onSubmit(buildPropertyPayload(values, familyId));
  };

  return (
    <>
      <Dialog open onOpenChange={open => { if (!open) requestClose(); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle className="font-display text-xl text-lucathi-navy">{title}</DialogTitle></DialogHeader>
          <PropertyFormFields
            values={values}
            onChange={patch => { setIsDirty(true); setValues(prev => ({ ...prev, ...patch })); }}
          />
          {error ? <p className="text-xs text-status-danger-text">{error}</p> : null}
          <p className="text-xs text-lucathi-gray">* campo obrigatório</p>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={requestClose} disabled={isPending}>Cancelar</Button>
            <Button onClick={submit} disabled={isPending} aria-busy={Boolean(isPending)}>{submitLabel}</Button>
          </div>
        </DialogContent>
      </Dialog>
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Encerrar?</AlertDialogTitle>
            <AlertDialogDescription>Deseja encerrar e descartar as alterações?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmOpen(false)}>Voltar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { setConfirmOpen(false); onClose(); }}>Encerrar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
