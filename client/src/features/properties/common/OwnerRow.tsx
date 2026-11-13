import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LabeledField } from "@/components/LabeledField";
import { parsePercentual } from "@shared/validation";
import { propertyOwnerFieldCopy as copy } from "../propertyFieldCopy";

type RightType = "PROPRIEDADE" | "USUFRUTO" | "NUA_PROPRIEDADE";

const rightTypeLabels: Record<RightType, string> = {
  PROPRIEDADE: "Propriedade",
  USUFRUTO: "Usufruto",
  NUA_PROPRIEDADE: "Nua-propriedade",
};

const selectClass = "h-9 w-full rounded-md border border-input bg-background px-2 text-xs";

interface OwnerRowProps {
  row: {
    id: string;
    personId: string | null;
    companyId: string | null;
    ownershipPercentage: number | string;
    rightType: string;
  };
  people: { id: string; fullName: string }[];
  companies: { id: string; legalName: string }[];
  editingId: string | null;
  setEditingId: (id: string | null) => void;
  editPercentage: string;
  setEditPercentage: (value: string) => void;
  editRightType: RightType;
  setEditRightType: (value: RightType) => void;
  updateOwner: any;
  propertyId: string;
  removeOwner: any;
}

export function OwnerRow({
  row,
  people,
  companies,
  editingId,
  setEditingId,
  editPercentage,
  setEditPercentage,
  editRightType,
  setEditRightType,
  updateOwner,
  propertyId,
  removeOwner,
}: OwnerRowProps) {
  const isEditing = editingId === row.id;
  const ownerName = row.companyId
    ? companies.find(c => c.id === row.companyId)?.legalName ?? "Sociedade"
    : people.find(p => p.id === row.personId)?.fullName ?? "Pessoa removida";

  return (
    <div
      key={row.id}
      className={`flex flex-wrap gap-2 rounded-lg border border-lucathi-line/60 bg-card px-2.5 py-1.5 text-xs ${
        isEditing ? "items-end" : "items-center"
      }`}
    >
      <span className="font-medium text-lucathi-navy">{ownerName}</span>
      {isEditing ? (
        <>
          <LabeledField label={copy.percentage.label} className="w-28">
            {id => (
              <Input
                id={id}
                value={editPercentage}
                onChange={e => setEditPercentage(e.target.value)}
                inputMode="decimal"
                className="h-9 text-xs"
                placeholder={copy.percentage.placeholder}
              />
            )}
          </LabeledField>
          <LabeledField label={copy.rightType.label}>
            {id => (
              <select
                id={id}
                value={editRightType}
                onChange={e => setEditRightType(e.target.value as RightType)}
                className={selectClass}
              >
                {Object.entries(rightTypeLabels).map(([value, label]) => (
                  <option key={value} value={value}>{label}</option>
                ))}
              </select>
            )}
          </LabeledField>
          <Button
            size="sm"
            className="h-7 px-2 text-xs"
            disabled={updateOwner.isPending}
            onClick={() => {
              const parsed = parsePercentual(editPercentage);
              if (parsed === null || parsed <= 0) {
                return;
              }
              updateOwner.mutate({
                propertyId,
                ownerId: row.id,
                ownershipPercentage: parsed,
                rightType: editRightType,
              });
            }}
          >
            Salvar
          </Button>
          <Button size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => setEditingId(null)}>
            Cancelar
          </Button>
        </>
      ) : (
        <>
          <span className="text-lucathi-gray">
            {row.ownershipPercentage}% ·{" "}
            {rightTypeLabels[row.rightType as RightType] ?? row.rightType}
          </span>
          <button
            type="button"
            className="ml-auto rounded px-1.5 py-0.5 text-[11px] font-medium text-lucathi-navy hover:bg-lucathi-mist"
            onClick={() => setEditingId(row.id)}
          >
            Editar
          </button>
          <button
            type="button"
            aria-label="Remover titularidade"
            className="rounded px-1.5 py-0.5 text-status-danger-text hover:bg-status-danger-bg"
            disabled={removeOwner.isPending}
            onClick={() =>
              removeOwner.mutate({
                propertyId,
                ownerId: row.id,
              })
            }
          >
            <Trash2 className="size-3.5" />
          </button>
        </>
      )}
    </div>
  );
}