import { useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import {
  emptyHoldingForm,
  holdingFormFromDetails,
  holdingFormToFields,
  holdingTotalsFromForm,
  type HoldingFormState,
} from "./holdingDetails";

type DetailsQueryOutput = {
  company?: { isOffshore?: boolean | null; legalName?: string | null; taxNumber?: string | null } | null;
  propertyValue?: number | null;
  people?: unknown[];
  stakeholders?: unknown[];
  certidoes?: unknown[];
};

function deriveCompanyView(detailsPayload: DetailsQueryOutput | undefined, form: HoldingFormState) {
  const company = detailsPayload?.company;
  const international = company?.isOffshore === true;
  const propertyValue = detailsPayload?.propertyValue ?? 0;
  return {
    company,
    international,
    currency: international ? "$" : "R$",
    legalName: company?.legalName ?? null,
    taxNumber: company?.taxNumber ?? null,
    propertyValue,
    totals: holdingTotalsFromForm(form, propertyValue),
  };
}

export function useCompanyDetailsForm(familyId: string, companyId: string | null, onClose: () => void) {
  const trpcUtils = trpc.useUtils();
  const enabled = Boolean(companyId);
  const query = trpc.companies.getDetails.useQuery({ companyId: companyId ?? "" }, { enabled });
  const [form, setForm] = useState<HoldingFormState>(emptyHoldingForm);
  const isDirtyRef = useRef(false);
  const detailsPayload = query.data;

  useEffect(() => {
    isDirtyRef.current = false;
    setForm(emptyHoldingForm);
  }, [companyId]);

  useEffect(() => {
    if (!detailsPayload || isDirtyRef.current) return;
    setForm(holdingFormFromDetails(detailsPayload.details));
  }, [detailsPayload]);

  const save = trpc.companies.upsertDetails.useMutation({
    onSuccess: () => {
      isDirtyRef.current = false;
      trpcUtils.companies.getDetails.invalidate();
      trpcUtils.companies.list.invalidate({ familyId });
      trpcUtils.certidoes.list.invalidate({ familyId });
      trpcUtils.families.getManagedWealth.invalidate();
      toast.success("Detalhes da holding salvos.");
      onClose();
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const update = (key: keyof HoldingFormState, value: string) => {
    isDirtyRef.current = true;
    setForm(previous => ({ ...previous, [key]: value }));
  };
  const updateMultiple = (patch: Partial<HoldingFormState>) => {
    isDirtyRef.current = true;
    setForm(previous => ({ ...previous, ...patch }));
  };
  const view = deriveCompanyView(detailsPayload, form);
  const submitHolding = (event: FormEvent) => {
    event.preventDefault();
    if (!companyId || !view.company) return;
    save.mutate({ companyId, fields: holdingFormToFields(form) });
  };

  return {
    enabled, query, form, ...view,
    people: detailsPayload?.people ?? [],
    stakeholders: detailsPayload?.stakeholders ?? [],
    certidoes: detailsPayload?.certidoes ?? [],
    isPending: save.isPending, update, updateMultiple, submitHolding,
  };
}
