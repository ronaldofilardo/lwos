import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { formatarIdadeDecimal, idadeDecimal, mascaraCpf } from "@shared/validation";
import { mascaraTelefone } from "./mascaraTelefone";
import type { PersonFormState } from "./usePersonFormState";

export function PersonBirthAndTaxFields({ state, requirement }: { state: PersonFormState; requirement: string }) {
  return (
    <>
      <LabeledField label="CPF (obrigatório)">
        {fieldId => (
          <>
            <Input id={fieldId} value={state.taxId} onChange={event => state.setTaxId(mascaraCpf(event.target.value))} placeholder="Ex.: 123.456.789-09" inputMode="numeric" />
            {state.taxId.replace(/\D/g, "").length > 0 && !state.cpfOk ? (
              <p className="text-xs text-status-danger-text">CPF inválido.</p>
            ) : null}
          </>
        )}
      </LabeledField>
      <LabeledField label="Data de nascimento">
        {fieldId => (
          <>
            <Input id={fieldId} type="date" value={state.birthDate} onChange={event => state.setBirthDate(event.target.value)} placeholder="dd/mm/aaaa" />
            {state.birthDate && state.birthOk ? (
              <p className="text-xs text-lucathi-gray">{formatarIdadeDecimal(idadeDecimal(state.birthDate))}</p>
            ) : null}
            {state.birthDate && !state.birthOk ? (
              <p className="text-xs text-status-danger-text">Data de nascimento inválida.</p>
            ) : null}
          </>
        )}
      </LabeledField>
      <LabeledField label={`Telefone (${requirement})`}>
        {fieldId => (
          <Input id={fieldId} value={state.phone} onChange={event => state.setPhone(mascaraTelefone(event.target.value))} placeholder="Ex.: (11) 91234-5678" inputMode="tel" />
        )}
      </LabeledField>
    </>
  );
}
