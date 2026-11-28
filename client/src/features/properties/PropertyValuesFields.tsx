import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { inputClass } from "./propertyFormRules";
import { propertyFieldCopy as copy } from "./propertyFieldCopy";
import {
  useMoneyInput,
  usePercentInput,
  formatDateBR,
} from "@/shared/hooks/useMoneyInput";
import type { PropertyFormValues } from "./propertyFormValues";

function MoneyField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  const { inputProps } = useMoneyInput(value, onChange);
  return (
    <LabeledField label={label}>
      {id => (
        <Input
          id={id}
          className={inputClass}
          {...inputProps}
          placeholder="R$ 0,00"
        />
      )}
    </LabeledField>
  );
}

export function PropertyValuesFields({
  values,
  onChange,
}: {
  values: PropertyFormValues;
  onChange: (next: Partial<PropertyFormValues>) => void;
}) {
  const set = (patch: Partial<PropertyFormValues>) => onChange(patch);

  const { inputProps: itbiProps } = usePercentInput(values.itbiRate, val =>
    set({ itbiRate: val })
  );
  const { inputProps: laudemioProps } = usePercentInput(
    values.laudemioRate,
    val => set({ laudemioRate: val })
  );

  const venalLabel =
    values.kind === "RURAL" ? "Valor da Terra Nua – VTN" : copy.venalValue.label;

  return (
    <>
      <LabeledField label={copy.acquisitionDate.label}>
        {id => (
          <Input
            id={id}
            className={inputClass}
            inputMode="numeric"
            value={values.acquisitionDate}
            onChange={e => set({ acquisitionDate: formatDateBR(e.target.value) })}
            placeholder={copy.acquisitionDate.placeholder}
            maxLength={10}
          />
        )}
      </LabeledField>

      <MoneyField
        label={copy.declaredValue.label}
        value={values.declaredValue}
        onChange={val => set({ declaredValue: val })}
      />
      <MoneyField
        label={copy.marketValue.label}
        value={values.marketValue}
        onChange={val => set({ marketValue: val })}
      />
      <MoneyField
        label={venalLabel}
        value={values.venalValue}
        onChange={val => set({ venalValue: val })}
      />
      <MoneyField
        label={copy.irGcapValue.label}
        value={values.irGcapValue}
        onChange={val => set({ irGcapValue: val })}
      />
      <MoneyField
        label={copy.emolumentsValue.label}
        value={values.emolumentsValue}
        onChange={val => set({ emolumentsValue: val })}
      />

      <div className="grid grid-cols-[1fr_1fr] items-end gap-2">
        <LabeledField label={copy.itbiRate.label}>
          {id => (
            <Input
              id={id}
              className={inputClass}
              {...itbiProps}
              placeholder={copy.itbiRate.placeholder}
            />
          )}
        </LabeledField>
        <label className="flex h-9 items-center gap-2 text-xs text-lucathi-navy">
          <input
            type="checkbox"
            checked={values.hasLaudemio}
            onChange={() => set({ hasLaudemio: !values.hasLaudemio })}
            className="size-4 rounded border-lucathi-line"
          />
          Laudêmio/Aforamento
        </label>
      </div>

      {values.hasLaudemio ? (
        <LabeledField label={copy.laudemioRate.label}>
          {id => (
            <Input
              id={id}
              className={inputClass}
              {...laudemioProps}
              placeholder={copy.laudemioRate.placeholder}
            />
          )}
        </LabeledField>
      ) : null}
    </>
  );
}
