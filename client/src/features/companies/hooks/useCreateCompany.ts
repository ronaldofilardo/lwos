import { useState } from "react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { isCnpjValido, mascaraCnpj, normalizarCnpj } from "@shared/validation";

interface UseCreateCompanyParams {
  familyId: string;
  onSuccess: (companyId: string) => void;
  onClose: () => void;
}

export function useCreateCompany({ familyId, onSuccess, onClose }: UseCreateCompanyParams) {
  const utils = trpc.useUtils();
  const [legalName, setLegalName] = useState("");
  const [taxNumber, setTaxNumber] = useState("");
  const [isOffshore, setIsOffshore] = useState(false);
  const [isSearchingCnpj, setIsSearchingCnpj] = useState(false);

  const reset = () => {
    setLegalName("");
    setTaxNumber("");
    setIsOffshore(false);
    setIsSearchingCnpj(false);
  };

  const close = () => {
    reset();
    onClose();
  };

  const create = trpc.companies.create.useMutation({
    onSuccess: result => {
      utils.companies.list.invalidate({ familyId });
      utils.certidoes.list.invalidate({ familyId });
      utils.documents.list.invalidate({ familyId });
      utils.families.getManagedWealth.invalidate();
      toast.success(
        result.fromApi
          ? "Sociedade criada com dados oficiais da Receita Federal."
          : "Sociedade criada."
      );
      reset();
      onSuccess(result.companyId);
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const atualizarCnpj = (raw: string) => {
    const digits = normalizarCnpj(raw);
    const masked = mascaraCnpj(digits);
    setTaxNumber(masked);

    if (digits.length === 14 && isCnpjValido(digits)) {
      setIsSearchingCnpj(true);
      utils.companies.lookupCnpj
        .fetch({ cnpj: digits })
        .then(res => {
          if (res?.legalName && !legalName.trim()) {
            setLegalName(res.legalName);
          }
        })
        .catch(() => {})
        .finally(() => setIsSearchingCnpj(false));
    }
  };

  const alternarOffshore = (checked: boolean) => {
    setIsOffshore(checked);
    if (checked) setTaxNumber("");
  };

  const canSubmit =
    !create.isPending &&
    legalName.trim().length >= 3 &&
    (isOffshore || (taxNumber.trim().length > 0 && isCnpjValido(taxNumber)));

  const submeter = () => {
    if (!canSubmit) return;
    create.mutate({
      familyId,
      legalName: legalName.trim(),
      taxNumber: isOffshore ? undefined : normalizarCnpj(taxNumber),
      isOffshore,
    });
  };

  return {
    legalName,
    setLegalName,
    taxNumber,
    isOffshore,
    isSearchingCnpj,
    canSubmit,
    isPending: create.isPending,
    atualizarCnpj,
    alternarOffshore,
    submeter,
    close,
  };
}
