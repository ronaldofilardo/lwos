import { Dialog, DialogContent } from "@/components/ui/dialog";
import { errorMessage } from "@/lib/trpcError";
import { useCepLookup } from "@/shared/hooks/useCepLookup";
import { CompanyModalHeader } from "./CompanyModalHeader";
import { CompanyDetailsBody } from "./CompanyDetailsBody";
import { CompanyModalActions } from "./CompanyModalActions";
import { useCompanyDetailsForm } from "./useCompanyDetailsForm";

type ModalProps = {
  familyId: string;
  companyId: string | null;
  onClose: () => void;
};

export function CompanyDetailsModal({ familyId, companyId, onClose }: ModalProps) {
  const state = useCompanyDetailsForm(familyId, companyId, onClose);
  const { lookupCep, loading: loadingCep } = useCepLookup();

  return (
    <Dialog open={state.enabled} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-3xl">
        <CompanyModalHeader legalName={state.legalName} taxNumber={state.taxNumber} international={state.international} />
        {state.query.isLoading ? <p className="py-6 text-sm text-lucathi-gray">Carregando ficha…</p> : null}
        {state.query.isError ? <p className="py-6 text-sm text-status-danger-text">{errorMessage(state.query.error)}</p> : null}
        {!state.query.isLoading && !state.query.isError ? (
          <form onSubmit={state.submitHolding} className="space-y-6">
            <CompanyDetailsBody
              international={state.international} currency={state.currency}
              legalName={state.legalName} taxNumber={state.taxNumber}
              form={state.form} totals={state.totals} propertyValue={state.propertyValue}
              people={state.people} stakeholders={state.stakeholders} certidoes={state.certidoes}
              update={state.update} updateMultiple={state.updateMultiple}
              lookupCep={lookupCep} loadingCep={loadingCep}
            />
            <CompanyModalActions onClose={onClose} disabled={!state.company} isPending={state.isPending} />
          </form>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
