import { Trash2 } from "lucide-react";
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

interface OwnerRowProps {
  row: { id: string; personId: string | null; companyId: string | null; ownershipPercentage: number | string; rightType: string };
  people: { id: string; fullName: string }[];
  companies: { id: string; legalName: string }[];
  editingId: string | null; setEditingId: (id: string | null) => void;
  editPercentage: string; setEditPercentage: (value: string) => void;
  editRightType: RightType; setEditRightType: (value: RightType) => void;
  updateOwner: { isPending: boolean; mutate: (input: { propertyId: string; ownerId: string; ownershipPercentage: number; rightType: RightType }) => void };
  propertyId: string;
  removeOwner: { isPending: boolean; mutate: (input: { propertyId: string; ownerId: string }) => void };
}

export function OwnerRow({
  row, people, companies, editingId, setEditingId, editPercentage, setEditPercentage,
  editRightType, setEditRightType, updateOwner, propertyId, removeOwner,
}: OwnerRowProps) {
  const isEditing = editingId === row.id;
  const ownerName = row.companyId
    ? companies.find(company => company.id === row.companyId)?.legalName ?? "Sociedade"
    : people.find(person => person.id === row.personId)?.fullName ?? "Pessoa removida";

  return (
    <div className={`flex flex-wrap gap-2 rounded-lg border border-lucathi-line/60 bg-card px-2.5 py-1.5 text-xs ${isEditing ? "items-end" : "items-center"}`}>
      <span className="font-medium text-lucathi-navy">{ownerName}</span>
      {isEditing ? (
        <>
          <LabeledField label={copy.percentage.label} className="w-28">
            {fieldId => <Input id={fieldId} value={editPercentage} onChange={event => setEditPercentage(event.target.value)} inputMode="decimal" className="h-9 text-xs" placeholder={copy.percentage.placeholder} />}
          </LabeledField>
          <LabeledField label={copy.rightType.label}>
            {fieldId => (
              <select id={fieldId} value={editRightType} onChange={event => setEditRightType(event.target.value as RightType)} className={selectClass}>
                {Object.entries(rightTypeLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            )}
          </LabeledField>
          <Button
            size="sm" className="h-7 px-2 text-xs" disabled={updateOwner.isPending}
            onClick={() => {
              const parsed = parsePercentual(editPercentage);
              if (parsed === null || parsed <= 0) return;
              updateOwner.mutate({ propertyId, ownerId: row.id, ownershipPercentage: parsed, rightType: editRightType });
            }}
          >
            Salvar
          </Button>
          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setEditingId(null)}>Cancelar</Button>
        </>
      ) : (
        <>
          <span className="text-lucathi-gray">{row.ownershipPercentage}% — {rightTypeLabels[row.rightType as RightType] ?? row.rightType}</span>
          <Button type="button" variant="ghost" size="sm" className="ml-auto h-7 px-2 text-xs text-lucathi-navy hover:bg-lucathi-mist" onClick={() => setEditingId(row.id)}>Editar</Button>
          <Button type="button" variant="ghost" size="icon-sm" aria-label="Remover titularidade" className="size-7 text-status-danger-text hover:bg-status-danger-bg hover:text-status-danger-text" disabled={removeOwner.isPending} onClick={() => removeOwner.mutate({ propertyId, ownerId: row.id })}><Trash2 className="size-3.5" /></Button>
        </>
      )}
    </div>
  );
}
