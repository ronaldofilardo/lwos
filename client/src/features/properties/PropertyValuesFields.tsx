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

type MoneyKey =
  | "declaredValue"
  | "marketValue"
  | "venalValue"
  | "irGcapValue"
  | "emolumentsValue";

export function PropertyValuesFields({
  values,
  onChange,
}: {
  values: PropertyFormValues;
  onChange: (next: Partial<PropertyFormValues>) => void;
}) {
  const set = (patch: Partial<PropertyFormValues>) => onChange(patch);

  const moneyField = (key: MoneyKey) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const { inputProps } = useMoneyInput(values[key], val =>
      set({ [key]: val } as Partial<PropertyFormValues>)
    );
    return (
      <LabeledField label={copy[key].label}>
        {id => (
          <Input
            id={id}
            className={inputClass}
            {...inputProps}
            placeholder={copy[key].placeholder}
          />
        )}
      </LabeledField>
    );
  };

  const { inputProps: itbiProps } = usePercentInput(values.itbiRate, val =>
    set({ itbiRate: val })
  );
  const { inputProps: laudemioProps } = usePercentInput(
    values.laudemioRate,
    val => set({ laudemioRate: val })
  );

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

      {moneyField("declaredValue")}
      {moneyField("marketValue")}
      {moneyField("venalValue")}
      {moneyField("irGcapValue")}
      {moneyField("emolumentsValue")}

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
