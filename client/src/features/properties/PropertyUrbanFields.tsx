import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { propertyFieldCopy as copy } from "./propertyFieldCopy";
import { inputClass } from "./propertyFormRules";
import { PropertyRegistrationFields } from "./PropertyRegistrationFields";
import type { PropertyFormValues } from "./propertyFormValues";

export function PropertyUrbanFields({
  values, onChange,
}: {
  values: PropertyFormValues;
  onChange: (next: Partial<PropertyFormValues>) => void;
}) {
  return (
    <>
      {values.kind === "URBANO" ? (
        <LabeledField label={copy.inscricaoImobiliaria.label}>
          {fieldId => (
            <Input
              id={fieldId} className={inputClass} value={values.inscricaoImobiliaria}
              onChange={event => onChange({ inscricaoImobiliaria: event.target.value })}
              placeholder={copy.inscricaoImobiliaria.placeholder}
            />
          )}
        </LabeledField>
      ) : null}
      <div className="col-span-full rounded-xl border border-lucathi-line/50 bg-lucathi-mist/50 p-3">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-lucathi-navy">
          <input
            type="checkbox" checked={!values.hasRegistration}
            onChange={() => onChange({ hasRegistration: !values.hasRegistration })}
            className="size-4 rounded border-lucathi-line text-lucathi-navy"
          />
          Não há matrícula registrada (Imóvel em construção, posse ou loteamento)
        </label>
        <PropertyRegistrationFields values={values} onChange={onChange} />
      </div>
    </>
  );
}
