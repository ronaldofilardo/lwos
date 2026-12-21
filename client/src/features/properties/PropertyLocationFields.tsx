import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { UFS } from "@shared/validation";
import { inputClass, selectClass } from "./propertyFormRules";
import { propertyFieldCopy as copy } from "./propertyFieldCopy";
import { PropertyCepField } from "./PropertyCepField";
import type { PropertyFormValues } from "./propertyFormValues";

export function PropertyLocationFields({
  values,
  onChange,
}: {
  values: PropertyFormValues;
  onChange: (next: Partial<PropertyFormValues>) => void;
}) {
  const set = (patch: Partial<PropertyFormValues>) => onChange(patch);

  return (
    <div className="col-span-full space-y-2.5">
      <LabeledField label={copy.description.label}>
        {id => (
          <Input
            id={id}
            className={inputClass}
            value={values.description}
            onChange={event => set({ description: event.target.value })}
            placeholder={copy.description.placeholder}
          />
        )}
      </LabeledField>

      {/* Linha 1: CEP (140px) / Cidade (1fr) / UF (85px) */}
      <div className="grid grid-cols-[140px_1fr_85px] gap-2">
        <PropertyCepField values={values} onChange={onChange} />
        <LabeledField label={copy.city.label}>
          {id => (
            <Input id={id} className={inputClass} value={values.propertyCity} onChange={event => set({ propertyCity: event.target.value })} placeholder={copy.city.placeholder} />
          )}
        </LabeledField>
        <LabeledField label={copy.uf.label}>
          {id => (
            <select id={id} value={values.uf} onChange={event => set({ uf: event.target.value })} className={selectClass}>
              <option value="">{copy.uf.placeholder}</option>
              {UFS.map(uf => (<option key={uf} value={uf}>{uf}</option>))}
            </select>
          )}
        </LabeledField>
      </div>

      {/* Linha 2: Logradouro com largura total expandida (1fr) / Número (100px) */}
      <div className="grid grid-cols-[1fr_100px] gap-2">
        <LabeledField label={copy.street.label}>
          {id => (
            <Input
              id={id}
              className={inputClass}
              title={values.street || undefined}
              value={values.street ?? ""}
              onChange={event => set({ street: event.target.value })}
              placeholder={copy.street.placeholder}
            />
          )}
        </LabeledField>
        <LabeledField label={copy.streetNumber.label}>
          {id => (
            <Input id={id} className={inputClass} value={values.streetNumber ?? ""} onChange={event => set({ streetNumber: event.target.value })} placeholder={copy.streetNumber.placeholder} />
          )}
        </LabeledField>
      </div>

      {/* Linha 3: Bairro (1fr) / Tipo de Imóvel (1fr) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <LabeledField label={copy.neighborhood.label}>
          {id => (
            <Input
              id={id}
              className={inputClass}
              title={values.neighborhood || undefined}
              value={values.neighborhood ?? ""}
              onChange={event => set({ neighborhood: event.target.value })}
              placeholder={copy.neighborhood.placeholder}
            />
          )}
        </LabeledField>
        <LabeledField label={copy.kind.label}>
          {id => (
            <select id={id} value={values.kind} onChange={event => set({ kind: event.target.value as PropertyFormValues["kind"] })} className={selectClass}>
              <option value="">{copy.kind.placeholder}</option>
              <option value="URBANO">Urbano</option>
              <option value="RURAL">Rural</option>
            </select>
          )}
        </LabeledField>
      </div>
    </div>
  );
}
