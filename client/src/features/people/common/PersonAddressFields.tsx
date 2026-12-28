import { Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { UFS, type Uf } from "@shared/validation";
import { useCepLookup } from "@/shared/hooks/useCepLookup";
import type { PersonFormState } from "./usePersonFormState";

const selectClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

export function PersonAddressFields({ state }: { state: PersonFormState }) {
  const { lookupCep, loading: loadingCep } = useCepLookup();

  const onCepChange = (raw: string) => {
    const val = raw.replace(/\D/g, "").slice(0, 8);
    state.setCep(val);
    if (val.length !== 8) return;
    lookupCep(val, addr => {
      if (addr.street) state.setStreet(addr.street);
      if (addr.complement && !state.complement) state.setComplement(addr.complement);
      if (addr.district) state.setDistrict(addr.district);
      if (addr.city) state.setCity(addr.city);
      if (addr.uf && UFS.includes(addr.uf as Uf)) state.setUf(addr.uf as Uf);
    });
  };

  return (
    <div className="grid gap-2 md:grid-cols-3">
      <LabeledField label="CEP">
        {fieldId => (
          <div className="relative">
            <Input id={fieldId} value={state.cep} onChange={event => onCepChange(event.target.value)} placeholder={loadingCep ? "Buscando CEP..." : "Ex.: 01310100"} inputMode="numeric" />
            {loadingCep ? <Loader2 className="absolute right-2.5 top-2.5 size-4 motion-safe:animate-spin text-muted-foreground" /> : null}
          </div>
        )}
      </LabeledField>
      <LabeledField label="Logradouro" className="md:col-span-2">
        {fieldId => <Input id={fieldId} value={state.street} onChange={event => state.setStreet(event.target.value)} placeholder="Ex.: Avenida Paulista" />}
      </LabeledField>
      <LabeledField label="Número">
        {fieldId => <Input id={fieldId} value={state.number} onChange={event => state.setNumber(event.target.value)} placeholder="Ex.: 1000" />}
      </LabeledField>
      <LabeledField label="Complemento">
        {fieldId => <Input id={fieldId} value={state.complement} onChange={event => state.setComplement(event.target.value)} placeholder="Ex.: Apto 101" />}
      </LabeledField>
      <LabeledField label="Bairro">
        {fieldId => <Input id={fieldId} value={state.district} onChange={event => state.setDistrict(event.target.value)} placeholder="Ex.: Bela Vista" />}
      </LabeledField>
      <LabeledField label="Cidade">
        {fieldId => <Input id={fieldId} value={state.city} onChange={event => state.setCity(event.target.value)} placeholder="Ex.: São Paulo" />}
      </LabeledField>
      <LabeledField label="Estado">
        {fieldId => (
          <select id={fieldId} value={state.uf} onChange={event => state.setUf(event.target.value as Uf | "")} className={selectClass}>
            <option value="">Selecione</option>
            {UFS.map(ufOption => <option key={ufOption} value={ufOption}>{ufOption}</option>)}
          </select>
        )}
      </LabeledField>
    </div>
  );
}
