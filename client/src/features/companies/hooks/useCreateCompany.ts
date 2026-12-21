import { useEffect, useRef, useState } from "react";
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
  const trpcUtils = trpc.useUtils();
  const lookupSeqRef = useRef(0);
  const mountedRef = useRef(true);
  const [legalName, setLegalName] = useState("");
  const [taxNumber, setTaxNumber] = useState("");
  const [isOffshore, setIsOffshore] = useState(false);
  const [isSearchingCnpj, setIsSearchingCnpj] = useState(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      lookupSeqRef.current += 1;
    };
  }, []);

  const reset = () => {
    lookupSeqRef.current += 1;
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
      trpcUtils.companies.list.invalidate({ familyId });
      trpcUtils.certidoes.list.invalidate({ familyId });
      trpcUtils.documents.list.invalidate({ familyId });
      trpcUtils.families.getManagedWealth.invalidate();
      toast.success(
        result.fromApi ? "Sociedade criada com dados oficiais da Receita Federal." : "Sociedade criada."
      );
      reset();
      onSuccess(result.companyId);
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const atualizarCnpj = (raw: string) => {
    const digits = normalizarCnpj(raw);
    setTaxNumber(mascaraCnpj(digits));
    const seq = lookupSeqRef.current + 1;
    lookupSeqRef.current = seq;
    if (digits.length !== 14 || !isCnpjValido(digits)) {
      setIsSearchingCnpj(false);
      return;
    }
    setIsSearchingCnpj(true);
    trpcUtils.companies.lookupCnpj
      .fetch({ cnpj: digits })
      .then(res => {
        if (!mountedRef.current || lookupSeqRef.current !== seq) return;
        const fetchedName = res?.legalName;
        if (fetchedName) setLegalName(prev => (prev.trim() ? prev : fetchedName));
      })
      .catch(() => {})
      .finally(() => {
        if (mountedRef.current && lookupSeqRef.current === seq) setIsSearchingCnpj(false);
      });
  };

  const alternarOffshore = (checked: boolean) => {
    setIsOffshore(checked);
    if (checked) {
      lookupSeqRef.current += 1;
      setIsSearchingCnpj(false);
      setTaxNumber("");
    }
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
    legalName, setLegalName, taxNumber, isOffshore, isSearchingCnpj,
    canSubmit, isPending: create.isPending, atualizarCnpj, alternarOffshore, submeter, close,
  };
}
