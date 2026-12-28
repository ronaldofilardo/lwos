import { Building2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useCreateCompany } from "../hooks/useCreateCompany";

interface CreateCompanyDialogProps {
  open: boolean; familyId: string; onClose: () => void; onSuccess: (companyId: string) => void;
}

export function CreateCompanyDialog({ open, familyId, onClose, onSuccess }: CreateCompanyDialogProps) {
  const form = useCreateCompany({ familyId, onSuccess, onClose });
  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={val => { if (!val && !form.isPending) form.close(); }}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display text-xl text-lucathi-navy">
            <Building2 className="size-5" aria-hidden="true" /> Nova sociedade
          </DialogTitle>
          <DialogDescription>Cadastre uma holding ou offshore para a família.</DialogDescription>
        </DialogHeader>
        <form onSubmit={event => { event.preventDefault(); form.submeter(); }} className="space-y-4">
          <label className="flex cursor-pointer items-center gap-2 text-sm text-lucathi-navy">
            <input
              type="checkbox"
              checked={form.isOffshore}
              onChange={event => form.alternarOffshore(event.target.checked)}
              className="size-4 rounded border-input accent-primary"
            />
            Sociedade offshore (internacional)
          </label>
          {!form.isOffshore ? (
            <LabeledField label="CNPJ">
              {fieldId => (
                <div className="relative">
                  <Input id={fieldId} value={form.taxNumber} onChange={event => form.atualizarCnpj(event.target.value)} placeholder="00.000.000/0000-00" maxLength={18} />
                  {form.isSearchingCnpj ? <Loader2 className="absolute right-3 top-2.5 size-4 motion-safe:animate-spin text-lucathi-gray" aria-hidden="true" /> : null}
                </div>
              )}
            </LabeledField>
          ) : null}
          <LabeledField label="Denominação Social / Razão Social">
            {fieldId => <Input id={fieldId} value={form.legalName} onChange={event => form.setLegalName(event.target.value)} placeholder="Ex.: Silva Participações Ltda." />}
          </LabeledField>
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" disabled={form.isPending} onClick={form.close}>Cancelar</Button>
            <Button type="submit" disabled={!form.canSubmit || form.isPending} aria-busy={form.isPending}>
              {form.isPending ? "Criando…" : "Criar sociedade"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
