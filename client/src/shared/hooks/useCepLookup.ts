import { useEffect, useRef, useState } from "react";
import { trpc } from "../../lib/trpc";
import { toast } from "sonner";
import type { AddressLookupResult } from "../../../../server/features/address/viacep-types";

export type { AddressLookupResult };

export function useCepLookup() {
  const [loading, setLoading] = useState(false);
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);
  const trpcUtils = trpc.useUtils();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  const lookupCep = async (
    rawCep: string,
    onFound?: (address: AddressLookupResult) => void
  ): Promise<AddressLookupResult | null> => {
    const cleanCep = rawCep.replace(/\D/g, "");
    if (cleanCep.length !== 8) return null;

    const requestId = requestIdRef.current + 1;
    requestIdRef.current = requestId;
    setLoading(true);
    try {
      const address = await trpcUtils.address.lookupCep.fetch({ cep: cleanCep });
      if (!mountedRef.current || requestIdRef.current !== requestId) return null;
      if (!address) {
        toast.info("CEP não localizado. Preencha o endereço manualmente.");
        return null;
      }
      onFound?.(address);
      return address;
    } catch {
      if (!mountedRef.current || requestIdRef.current !== requestId) return null;
      toast.warning("Não foi possível consultar o CEP automaticamente.");
      return null;
    } finally {
      if (mountedRef.current && requestIdRef.current === requestId) {
        setLoading(false);
      }
    }
  };

  return { lookupCep, loading };
}
