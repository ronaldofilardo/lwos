import { LabeledField } from "@/components/LabeledField";
import { Textarea } from "@/components/ui/textarea";
import { PersonAddressFields } from "./PersonAddressFields";
import type { PersonFormState } from "./usePersonFormState";

export function PersonContactFields({ state }: { state: PersonFormState }) {
  return (
    <>
      <fieldset className="space-y-2 rounded-xl border border-lucathi-line/70 p-3">
        <legend className="px-1 text-xs font-semibold uppercase tracking-wider text-lucathi-gray">Endereço</legend>
        {!state.isTitular ? (
          <label className="flex cursor-pointer items-center gap-2 text-sm text-lucathi-navy">
            <input
              type="checkbox"
              className="size-4 rounded accent-lucathi-deep"
              checked={state.addressSameAsPrimary}
              onChange={event => state.setAddressSameAsPrimary(event.target.checked)}
            />
            Mesmo endereço do titular
          </label>
        ) : null}
        {state.addressSameAsPrimary && !state.isTitular ? (
          <p className="text-xs italic text-lucathi-gray">
            O endereço residencial será o mesmo já cadastrado para o titular.
          </p>
        ) : null}
        {!state.addressSameAsPrimary || state.isTitular ? <PersonAddressFields state={state} /> : null}
      </fieldset>
      <LabeledField label="Observação">
        {fieldId => (
          <Textarea id={fieldId} value={state.note} onChange={event => state.setNote(event.target.value)} placeholder="Ex.: Informações adicionais" />
        )}
      </LabeledField>
    </>
  );
}
