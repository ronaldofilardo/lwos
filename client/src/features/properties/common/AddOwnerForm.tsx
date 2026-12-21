import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { parsePercentual } from "@shared/validation";
import { propertyOwnerFieldCopy as copy } from "../propertyFieldCopy";

type RightType = "PROPRIEDADE" | "USUFRUTO" | "NUA_PROPRIEDADE";
const rightTypeLabels: Record<RightType, string> = {
  PROPRIEDADE: "Propriedade", USUFRUTO: "Usufruto", NUA_PROPRIEDADE: "Nua-propriedade",
};
const selectClass = "h-9 w-full rounded-md border border-input bg-background px-2 text-xs";

interface AddOwnerFormProps {
  familyId: string; propertyId: string;
  people: { id: string; fullName: string }[];
  companies: { id: string; legalName: string }[];
  ownerKind: "PESSOA" | "SOCIEDADE"; setOwnerKind: (value: "PESSOA" | "SOCIEDADE") => void;
  personId: string; setPersonId: (value: string) => void;
  companyId: string; setCompanyId: (value: string) => void;
  percentage: string; setPercentage: (value: string) => void;
  rightType: RightType; setRightType: (value: RightType) => void;
  addOwner: {
    isPending: boolean;
    mutate: (input: { propertyId: string; personId?: string; companyId?: string; ownershipPercentage: number; rightType: RightType }) => void;
  };
  isFull: boolean;
}

export function AddOwnerForm({
  propertyId, people, companies, ownerKind, setOwnerKind, personId, setPersonId,
  companyId, setCompanyId, percentage, setPercentage, rightType, setRightType, addOwner, isFull,
}: AddOwnerFormProps) {
  const canAdd = !isFull && (ownerKind === "PESSOA" ? Boolean(personId) : Boolean(companyId));
  return (
    <div className="grid items-end gap-2 md:grid-cols-5">
      <LabeledField label={copy.ownerKind.label}>
        {fieldId => (
          <select id={fieldId} value={ownerKind} onChange={event => { setOwnerKind(event.target.value as "PESSOA" | "SOCIEDADE"); setPersonId(""); setCompanyId(""); }} className={selectClass}>
            <option value="PESSOA">Pessoa</option>
            <option value="SOCIEDADE">Sociedade</option>
          </select>
        )}
      </LabeledField>
      {ownerKind === "PESSOA" ? (
        <LabeledField label={copy.person.label}>
          {fieldId => (
            <select id={fieldId} value={personId} onChange={event => setPersonId(event.target.value)} className={selectClass}>
              <option value="">{copy.person.placeholder}</option>
              {people.map(person => <option key={person.id} value={person.id}>{person.fullName}</option>)}
            </select>
          )}
        </LabeledField>
      ) : (
        <LabeledField label={copy.company.label}>
          {fieldId => (
            <select id={fieldId} value={companyId} onChange={event => setCompanyId(event.target.value)} className={selectClass}>
              <option value="">{copy.company.placeholder}</option>
              {companies.map(company => <option key={company.id} value={company.id}>{company.legalName}</option>)}
            </select>
          )}
        </LabeledField>
      )}
      <LabeledField label={copy.percentage.label}>
        {fieldId => <Input id={fieldId} value={percentage} onChange={event => setPercentage(event.target.value)} inputMode="decimal" className="h-9 text-xs" placeholder={copy.percentage.placeholder} />}
      </LabeledField>
      <LabeledField label={copy.rightType.label}>
        {fieldId => (
          <select id={fieldId} value={rightType} onChange={event => setRightType(event.target.value as RightType)} className={selectClass}>
            {Object.entries(rightTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        )}
      </LabeledField>
      <Button
        size="sm" disabled={!canAdd || addOwner.isPending}
        onClick={() => {
          const parsed = parsePercentual(percentage);
          if (parsed === null || parsed <= 0) return;
          addOwner.mutate({ propertyId, personId: ownerKind === "PESSOA" ? personId : undefined, companyId: ownerKind === "SOCIEDADE" ? companyId : undefined, ownershipPercentage: parsed, rightType });
        }}
      >
        Vincular
      </Button>
    </div>
  );
}
