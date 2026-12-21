import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { vinculoLabels } from "@/features/families/types";
import { PersonBirthAndTaxFields } from "./PersonBirthAndTaxFields";
import type { PersonFormState } from "./usePersonFormState";
import type { PersonSummary } from "./personFormTypes";

const selectClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

export function PersonIdentityFields({ state, isEdit, people = [] }: {
  state: PersonFormState; isEdit: boolean; people?: PersonSummary[];
}) {
  const parentLabel = state.vinculo === "NETO" ? "Pai/mãe (filho(a))" : "Pai/mãe (neto(a))";
  const requirement = state.isTitular ? "obrigatório" : "opcional";
  const hasTitular = people.some(person => person.isPrimaryContact || person.vinculo === "TITULAR");
  const hasConjuge = people.some(person => person.vinculo === "CONJUGE");
  const availableVinculos = Object.entries(vinculoLabels).filter(([key]) => {
    if (key === "CONJUGE" && (!hasTitular || hasConjuge)) return false;
    if (key === "TITULAR" && hasTitular) return false;
    return true;
  });

  return (
    <div className="grid gap-2 md:grid-cols-2">
      <LabeledField label="Vínculo com a família">
        {fieldId =>
          !isEdit ? (
            <select id={fieldId} value={state.vinculo} onChange={event => { state.setVinculo(event.target.value as typeof state.vinculo); state.setParentPersonId(""); }} className={selectClass}>
              {availableVinculos.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          ) : (
            <div id={fieldId} className="flex h-10 items-center rounded-md bg-lucathi-mist px-3 text-sm text-lucathi-gray">
              {vinculoLabels[state.vinculo]}
            </div>
          )
        }
      </LabeledField>
      {state.needsParent ? (
        <LabeledField label={parentLabel}>
          {fieldId => (
            <select id={fieldId} value={state.parentPersonId} onChange={event => state.setParentPersonId(event.target.value)} className={selectClass}>
              <option value="">
                {state.parentOptions.length ? "Selecione" : state.vinculo === "NETO" ? "Nenhum filho(a) cadastrado" : "Nenhum neto(a) cadastrado"}
              </option>
              {state.parentOptions.map(person => <option key={person.id} value={person.id}>{person.fullName}</option>)}
            </select>
          )}
        </LabeledField>
      ) : null}
      <LabeledField label="Nome completo">
        {fieldId => <Input id={fieldId} value={state.name} onChange={event => state.setName(event.target.value)} placeholder="Ex.: Maria da Silva" />}
      </LabeledField>
      <LabeledField label={`E-mail (${requirement})`}>
        {fieldId => <Input id={fieldId} value={state.email} onChange={event => state.setEmail(event.target.value)} placeholder="Ex.: maria@email.com" />}
      </LabeledField>
      <PersonBirthAndTaxFields state={state} requirement={requirement} />
    </div>
  );
}
