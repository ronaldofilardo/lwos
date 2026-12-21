import type { InputHTMLAttributes } from "react";
import { LabeledField } from "@/components/LabeledField";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ASSET_CATEGORY_LABELS, ASSET_CATEGORY_VALUES, DECLARED_VALUE_LABEL } from "../assetLabels";

const selectClass = "h-10 rounded-md border border-input bg-background px-3 text-sm";

interface AssetFormFieldsProps {
  description: string; setDescription: (value: string) => void;
  category: string; setCategory: (value: string) => void;
  declaredValue: string; parsedValue: number | null;
  moneyInputProps: InputHTMLAttributes<HTMLInputElement>;
  ownerPersonId: string; setOwnerPersonId: (value: string) => void;
  notes: string; setNotes: (value: string) => void;
  people: Array<{ id: string; fullName: string }>;
  emptyOptionLabel?: string;
}

export function AssetFormFields({
  description, setDescription, category, setCategory, declaredValue, parsedValue,
  moneyInputProps, ownerPersonId, setOwnerPersonId, notes, setNotes, people, emptyOptionLabel = "Selecione",
}: AssetFormFieldsProps) {
  return (
    <>
      <LabeledField label="Descrição do ativo *">
        {fieldId => <Input id={fieldId} value={description} onChange={event => setDescription(event.target.value)} className="h-10" />}
      </LabeledField>
      <LabeledField label="Categoria *">
        {fieldId => (
          <select id={fieldId} value={category} onChange={event => setCategory(event.target.value)} className={selectClass}>
            <option value="">{emptyOptionLabel}</option>
            {ASSET_CATEGORY_VALUES.map(value => (
              <option key={value} value={value}>{ASSET_CATEGORY_LABELS[value]}</option>
            ))}
          </select>
        )}
      </LabeledField>
      <LabeledField label={`${DECLARED_VALUE_LABEL} *`}>
        {fieldId => (
          <>
            <Input id={fieldId} className="h-10" {...moneyInputProps} />
            {declaredValue.trim() && parsedValue === null ? (
              <span className="text-xs text-status-danger-text">Valor inválido. Use o formato 100.000,00 (maior que zero).</span>
            ) : null}
          </>
        )}
      </LabeledField>
      <LabeledField label="Titular *">
        {fieldId => (
          <select id={fieldId} value={ownerPersonId} onChange={event => setOwnerPersonId(event.target.value)} className={selectClass}>
            <option value="">{emptyOptionLabel}</option>
            {people.map(person => <option key={person.id} value={person.id}>{person.fullName}</option>)}
          </select>
        )}
      </LabeledField>
      <LabeledField label="Observações">
        {fieldId => (
          <Textarea id={fieldId} value={notes} onChange={event => setNotes(event.target.value)} rows={3} maxLength={8000} className="min-h-20 resize-y" />
        )}
      </LabeledField>
      <p className="text-xs text-lucathi-gray">* - campo obrigatório</p>
    </>
  );
}
