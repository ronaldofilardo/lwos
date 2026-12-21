import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { civilStatusLabels, maritalRegimeLabels, type CivilStatus, type MaritalRegime } from "@/features/families/types";
import type { PersonFormState } from "./usePersonFormState";

const selectClass = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";

export function PersonSpouseFields({ state }: { state: PersonFormState }) {
  return (
    <>
      {state.showCivilStatus ? (
        <div className="grid gap-2 md:grid-cols-2">
          <LabeledField label="Estado civil">
            {fieldId => (
              <select
                id={fieldId} value={state.effectiveCivilStatus} disabled={state.menor}
                onChange={event => state.setCivilStatus(event.target.value as CivilStatus)} className={selectClass}
              >
                {Object.entries(civilStatusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            )}
          </LabeledField>
          {state.married ? (
            <LabeledField label="Regime de bens">
              {fieldId => (
                <select
                  id={fieldId} value={state.maritalRegime}
                  onChange={event => state.setMaritalRegime(event.target.value as MaritalRegime)} className={selectClass}
                >
                  {Object.entries(maritalRegimeLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
              )}
            </LabeledField>
          ) : null}
        </div>
      ) : null}
      {state.married ? (
        <>
          <LabeledField label="Nome do cônjuge">
            {fieldId => <Input id={fieldId} value={state.spouseName} onChange={event => state.setSpouseName(event.target.value)} placeholder="Ex.: João da Silva" />}
          </LabeledField>
          {!state.isTitular ? (
            <LabeledField label="CPF do cônjuge (opcional)">
              {fieldId => <Input id={fieldId} value={state.spouseCpf} onChange={event => state.setSpouseCpf(event.target.value)} placeholder="Ex.: 000.000.000-00" inputMode="numeric" maxLength={14} />}
            </LabeledField>
          ) : null}
        </>
      ) : null}
      {!state.isTitular ? (
        <label className="flex cursor-pointer items-center gap-2 text-sm text-lucathi-navy">
          <input type="checkbox" className="size-4 rounded accent-lucathi-deep" checked={state.isDependent} onChange={event => state.setIsDependent(event.target.checked)} />
          Dependente no IRPF do Titular
        </label>
      ) : null}
      {state.parentTooClose ? (
        <p className="text-xs text-status-warning-text">
          A idade do pai/mãe é muito próxima da do filho(a) — confira as datas de nascimento.
        </p>
      ) : null}
    </>
  );
}
