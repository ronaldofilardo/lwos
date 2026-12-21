import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { Textarea } from "@/components/ui/textarea";
import { projectObjectiveLabels, projectObjectiveOrder, type FamilyFormData, type ProjectObjective } from "../types";

type Props = {
  values: FamilyFormData; disabled: boolean; existingNames?: string[];
  onChange: (nextValues: FamilyFormData) => void; onSubmit: () => void;
};

export function FamilyForm({ values: formValues, disabled, existingNames, onChange, onSubmit }: Props) {
  const trimmedName = formValues.name.trim();
  const duplicateName =
    trimmedName.length >= 3 &&
    (existingNames ?? []).some(name => name.trim().toLowerCase() === trimmedName.toLowerCase());
  const toggleObjective = (objective: ProjectObjective) => {
    const objectives = formValues.objectives.includes(objective)
      ? formValues.objectives.filter(entry => entry !== objective)
      : [...formValues.objectives, objective];
    onChange({ ...formValues, objectives });
  };
  return (
    <div className="space-y-4">
      <LabeledField label="Projeto">
        {fieldId => (
          <Input id={fieldId} value={formValues.name} onChange={event => onChange({ ...formValues, name: event.target.value })} placeholder="Ex.: Família Silva" />
        )}
      </LabeledField>
      {duplicateName ? (
        <p className="flex items-center gap-1.5 text-xs text-status-warning-text">
          <AlertTriangle className="size-3.5 shrink-0" />
          Já existe um projeto com este nome. Você pode criar mesmo assim.
        </p>
      ) : null}
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-lucathi-navy">
          Objetivo <span className="text-lucathi-gray">(ao menos um)</span>
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {projectObjectiveOrder.map(objective => (
            <label key={objective} className="flex items-start gap-2 rounded-lg border border-lucathi-line px-3 py-2 text-sm text-lucathi-navy">
              <input type="checkbox" className="mt-0.5 size-4 accent-lucathi-deep" checked={formValues.objectives.includes(objective)} onChange={() => toggleObjective(objective)} />
              {projectObjectiveLabels[objective]}
            </label>
          ))}
        </div>
      </fieldset>
      <LabeledField label="Observação (opcional)">
        {fieldId => (
          <Textarea id={fieldId} value={formValues.notes} onChange={event => onChange({ ...formValues, notes: event.target.value })} placeholder="Ex.: Informações adicionais" />
        )}
      </LabeledField>
      <Button disabled={disabled || trimmedName.length < 3 || formValues.objectives.length === 0} onClick={onSubmit} className="w-full bg-lucathi-deep hover:bg-primary">
        Criar Projeto
      </Button>
    </div>
  );
}
