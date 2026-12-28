import { useCallback } from "react";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { UFS, type Uf } from "@shared/validation";
import { useCepLookup } from "@/shared/hooks/useCepLookup";
import { toast } from "sonner";
import { inputClass } from "./propertyFormRules";
import { propertyFieldCopy as copy } from "./propertyFieldCopy";
import type { PropertyFormValues } from "./propertyFormValues";

function formatCep(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 8);
  return digits.length > 5 ? `${digits.slice(0, 5)}-${digits.slice(5)}` : digits;
}

export function PropertyCepField({
  values,
  onChange,
}: {
  values: PropertyFormValues;
  onChange: (patch: Partial<PropertyFormValues>) => void;
}) {
  const { lookupCep, loading: loadingCep } = useCepLookup();

  const executeLookup = useCallback(async (rawCep: string) => {
    const clean = rawCep.replace(/\D/g, "");
    if (clean.length !== 8) return;

    await lookupCep(clean, addr => {
      const patch: Partial<PropertyFormValues> = {};
      if (addr.uf && UFS.includes(addr.uf as Uf)) {
        patch.uf = addr.uf;
        if (!values.registryUf) patch.registryUf = addr.uf;
      }
      if (addr.city) {
        patch.propertyCity = addr.city;
        if (!values.registryCity) patch.registryCity = addr.city;
      }
      if (addr.street) patch.street = addr.street;
      if (addr.district) patch.neighborhood = addr.district;
      if (!values.description && addr.street) {
        patch.description = [addr.street, addr.district, `${addr.city}/${addr.uf}`].filter(Boolean).join(", ");
      }
      onChange(patch);
      toast.success(`Endereço localizado: ${addr.city}/${addr.uf}`);
    });
  }, [lookupCep, values.registryUf, values.registryCity, values.description, onChange]);

  return (
    <LabeledField label={copy.cep.label}>
      {id => (
        <div className="relative">
          <Input
            id={id}
            className={`${inputClass} pr-7`}
            value={formatCep(values.cep)}
            onChange={event => {
              const digits = event.target.value.replace(/\D/g, "").slice(0, 8);
              onChange({ cep: digits });
              if (digits.length === 8) executeLookup(digits);
            }}
            onBlur={() => executeLookup(values.cep)}
            onKeyDown={event => event.key === "Enter" && (event.preventDefault(), executeLookup(values.cep))}
            placeholder={loadingCep ? "..." : "00000-000"}
            inputMode="numeric"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Buscar CEP"
            title="Buscar CEP"
            onClick={() => executeLookup(values.cep)}
            disabled={loadingCep || values.cep.replace(/\D/g, "").length !== 8}
            className="absolute right-1 top-1/2 size-6 -translate-y-1/2 text-lucathi-gray hover:bg-transparent hover:text-lucathi-navy disabled:opacity-30"
          >
            {loadingCep ? <Loader2 className="size-3.5 motion-safe:animate-spin text-lucathi-navy" /> : <Search className="size-3.5" />}
          </Button>
        </div>
      )}
    </LabeledField>
  );
}
