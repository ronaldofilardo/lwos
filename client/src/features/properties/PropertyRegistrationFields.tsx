import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { formatRegistrationNumber } from "@/shared/hooks/useMoneyInput";
import { UFS } from "@shared/validation";
import { propertyFieldCopy as copy } from "./propertyFieldCopy";
import { inputClass, selectClass } from "./propertyFormRules";
import type { PropertyFormValues } from "./propertyFormValues";

export function PropertyRegistrationFields({
  values, onChange,
}: {
  values: PropertyFormValues;
  onChange: (patch: Partial<PropertyFormValues>) => void;
}) {
  if (!values.hasRegistration) {
    return (
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        <LabeledField label={copy.alternativeDocType.label}>
          {fieldId => (
            <select
              id={fieldId} value={values.alternativeDocType} className={selectClass}
              onChange={event => onChange({ alternativeDocType: event.target.value as PropertyFormValues["alternativeDocType"] })}
            >
              <option value="ESCRITURA_PUBLICA">Escritura Pública de Compra e Venda / Posse</option>
              <option value="CONTRATO_COMPRA_VENDA">Contrato de Compra e Venda / Cessão de Direitos</option>
            </select>
          )}
        </LabeledField>
        <LabeledField label={copy.noRegistrationReason.label}>
          {fieldId => (
            <Input
              id={fieldId} className={inputClass} value={values.noRegistrationReason}
              onChange={event => onChange({ noRegistrationReason: event.target.value })}
              placeholder={copy.noRegistrationReason.placeholder}
            />
          )}
        </LabeledField>
      </div>
    );
  }
  return (
    <div className="mt-2 grid gap-2 sm:grid-cols-2">
      <LabeledField label={copy.registrationNumber.label}>
        {fieldId => (
          <Input
            id={fieldId} className={inputClass} inputMode="numeric" value={values.registrationNumber}
            onChange={event => onChange({ registrationNumber: formatRegistrationNumber(event.target.value) })}
            placeholder={copy.registrationNumber.placeholder}
          />
        )}
      </LabeledField>
      <div className="grid grid-cols-[130px_1fr] gap-2">
        <LabeledField label={copy.registryUf.label}>
          {fieldId => (
            <select id={fieldId} value={values.registryUf} onChange={event => onChange({ registryUf: event.target.value })} className={selectClass}>
              <option value="">{copy.registryUf.placeholder}</option>
              {UFS.map(uf => <option key={uf} value={uf}>{uf}</option>)}
            </select>
          )}
        </LabeledField>
        <LabeledField label={copy.registryCity.label}>
          {fieldId => (
            <Input id={fieldId} className={inputClass} value={values.registryCity} onChange={event => onChange({ registryCity: event.target.value })} placeholder={copy.registryCity.placeholder} />
          )}
        </LabeledField>
      </div>
      <LabeledField label={copy.registryOfficeNumber.label}>
        {fieldId => (
          <select id={fieldId} className={selectClass} value={values.registryOfficeNumber} onChange={event => onChange({ registryOfficeNumber: event.target.value })}>
            <option value="">{copy.registryOfficeNumber.placeholder}</option>
            {Array.from({ length: 55 }, (_, index) => index + 1).map(num => (
              <option key={num} value={String(num)}>{num}</option>
            ))}
          </select>
        )}
      </LabeledField>
    </div>
  );
}
