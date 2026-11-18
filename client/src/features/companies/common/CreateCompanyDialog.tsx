import { Building2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCreateCompany } from "../hooks/useCreateCompany";

interface CreateCompanyDialogProps {
  open: boolean;
  familyId: string;
  onClose: () => void;
  onSuccess: (companyId: string) => void;
}

export function CreateCompanyDialog({
  open,
  familyId,
  onClose,
  onSuccess,
}: CreateCompanyDialogProps) {
  if (!open) return null;

  const {
    legalName,
    setLegalName,
    taxNumber,
    isOffshore,
    isSearchingCnpj,
    canSubmit,
    isPending,
    atualizarCnpj,
    alternarOffshore,
    submeter,
    close,
  } = useCreateCompany({ familyId, onSuccess, onClose });

  return (
    <Dialog open={open} onOpenChange={val => (!val ? close() : null)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lucathi-navy">
            <Building2 className="size-5" /> Nova sociedade
          </DialogTitle>
          <DialogDescription>
            Cadastre uma holding ou offshore para a família.
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={e => {
            e.preventDefault();
            submeter();
          }}
          className="space-y-4"
        >
          <label className="flex items-center gap-2 text-sm text-lucathi-navy cursor-pointer">
            <input
              type="checkbox"
              checked={isOffshore}
              onChange={e => alternarOffshore(e.target.checked)}
              className="size-4 rounded border-input"
            />
            Sociedade offshore (internacional)
          </label>

          {!isOffshore ? (
            <LabeledField label="CNPJ">
              {id => (
                <div className="relative">
                  <Input
                    id={id}
                    value={taxNumber}
                    onChange={e => atualizarCnpj(e.target.value)}
                    placeholder="00.000.000/0000-00"
                    maxLength={18}
                  />
                  {isSearchingCnpj ? (
                    <Loader2 className="absolute right-3 top-2.5 size-4 animate-spin text-lucathi-gray" />
                  ) : null}
                </div>
              )}
            </LabeledField>
          ) : null}

          <LabeledField label="Denominação Social / Razão Social">
            {id => (
              <Input
                id={id}
                value={legalName}
                onChange={e => setLegalName(e.target.value)}
                placeholder="Ex.: Silva Participações Ltda."
              />
            )}
          </LabeledField>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={close}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={!canSubmit}
              className="bg-lucathi-deep hover:bg-primary"
            >
              {isPending ? "Criando…" : "Criar sociedade"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
