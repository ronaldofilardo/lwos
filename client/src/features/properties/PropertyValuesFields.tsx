import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { formatDateBR, useMoneyInput, usePercentInput } from "@/shared/hooks/useMoneyInput";
import { propertyFieldCopy as copy } from "./propertyFieldCopy";
import { inputClass } from "./propertyFormRules";
import type { PropertyFormValues } from "./propertyFormValues";

function MoneyField({ label, value, onChange }: { label: string; value: string; onChange: (val: string) => void }) {
  const { inputProps } = useMoneyInput(value, onChange);
  return (
    <LabeledField label={label}>
      {fieldId => <Input id={fieldId} className={inputClass} {...inputProps} placeholder="R$ 0,00" />}
    </LabeledField>
  );
}

export function PropertyValuesFields({ values, onChange }: {
  values: PropertyFormValues; onChange: (next: Partial<PropertyFormValues>) => void;
}) {
  const { inputProps: itbiProps } = usePercentInput(values.itbiRate, val => onChange({ itbiRate: val }));
  const { inputProps: laudemioProps } = usePercentInput(values.laudemioRate, val => onChange({ laudemioRate: val }));
  const venalLabel = values.kind === "RURAL" ? "Valor da Terra Nua – VTN" : copy.venalValue.label;

  return (
    <>
      <LabeledField label={copy.acquisitionDate.label}>
        {fieldId => (
          <Input
            id={fieldId} className={inputClass} inputMode="numeric" value={values.acquisitionDate}
            onChange={event => onChange({ acquisitionDate: formatDateBR(event.target.value) })}
            placeholder={copy.acquisitionDate.placeholder} maxLength={10}
          />
        )}
      </LabeledField>
      <MoneyField label={copy.declaredValue.label} value={values.declaredValue} onChange={val => onChange({ declaredValue: val })} />
      <MoneyField label={copy.marketValue.label} value={values.marketValue} onChange={val => onChange({ marketValue: val })} />
      <MoneyField label={venalLabel} value={values.venalValue} onChange={val => onChange({ venalValue: val })} />
      <MoneyField label={copy.irGcapValue.label} value={values.irGcapValue} onChange={val => onChange({ irGcapValue: val })} />
      <MoneyField label={copy.emolumentsValue.label} value={values.emolumentsValue} onChange={val => onChange({ emolumentsValue: val })} />
      <div className="grid grid-cols-[1fr_1fr] items-end gap-2">
        <LabeledField label={copy.itbiRate.label}>
          {fieldId => <Input id={fieldId} className={inputClass} {...itbiProps} placeholder={copy.itbiRate.placeholder} />}
        </LabeledField>
        <label className="flex h-9 items-center gap-2 text-xs text-lucathi-navy">
          <input type="checkbox" checked={values.hasLaudemio} onChange={() => onChange({ hasLaudemio: !values.hasLaudemio })} className="size-4 rounded border-lucathi-line" />
          Laudêmio/Aforamento
        </label>
      </div>
      {values.hasLaudemio ? (
        <LabeledField label={copy.laudemioRate.label}>
          {fieldId => <Input id={fieldId} className={inputClass} {...laudemioProps} placeholder={copy.laudemioRate.placeholder} />}
        </LabeledField>
      ) : null}
    </>
  );
}
