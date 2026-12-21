import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { parseNumeroPtBR } from "@shared/validation";
import { usePercentInput } from "@/shared/hooks/useMoneyInput";

interface StakeholderAddFormProps {
  people: Array<{ id: string; fullName: string }>;
  personId: string; setPersonId: (value: string) => void;
  externalName: string; setExternalName: (value: string) => void;
  externalCpf: string; setExternalCpf: (value: string) => void;
  percentage: string; setPercentage: (value: string) => void;
  isPending: boolean;
  onAdd: (percentage: number) => void;
}

export function StakeholderAddForm({
  people, personId, setPersonId, externalName, setExternalName,
  externalCpf, setExternalCpf, percentage, setPercentage, isPending, onAdd,
}: StakeholderAddFormProps) {
  const { inputProps: percentInputProps } = usePercentInput(percentage, setPercentage, {
    showPercentSign: false, placeholder: "0,00",
  });

  return (
    <>
      <div className="grid gap-2 md:grid-cols-3">
        <LabeledField label="Membro da família">
          {fieldId => (
            <select
              id={fieldId} value={personId}
              onChange={event => {
                setPersonId(event.target.value);
                if (event.target.value) { setExternalName(""); setExternalCpf(""); }
              }}
              className="h-9 w-full rounded-md border border-input bg-background px-2 text-xs"
            >
              <option value="">Selecione</option>
              {people.map(person => <option key={person.id} value={person.id}>{person.fullName}</option>)}
            </select>
          )}
        </LabeledField>
        <LabeledField label="Não-membro (nome completo)">
          {fieldId => (
            <Input
              id={fieldId} value={externalName}
              onChange={event => { setExternalName(event.target.value); if (event.target.value) setPersonId(""); }}
              placeholder="Ex.: João da Silva" className="h-9 text-xs" disabled={Boolean(personId)}
            />
          )}
        </LabeledField>
        <LabeledField label="CPF (opcional)">
          {fieldId => (
            <Input
              id={fieldId} value={externalCpf}
              onChange={event => { setExternalCpf(event.target.value); if (event.target.value) setPersonId(""); }}
              placeholder="000.000.000-00" className="h-9 text-xs" disabled={Boolean(personId)}
            />
          )}
        </LabeledField>
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <LabeledField label="Participação (%)" className="w-40">
          {fieldId => <Input id={fieldId} {...percentInputProps} className="h-9 text-xs" />}
        </LabeledField>
        <Button
          size="sm" disabled={(!personId && !externalName) || !percentage || isPending}
          onClick={() => onAdd(parseNumeroPtBR(percentage) ?? Number(percentage))} className="h-9"
        >
          {isPending ? "Adicionando…" : "Adicionar"}
        </Button>
      </div>
    </>
  );
}
