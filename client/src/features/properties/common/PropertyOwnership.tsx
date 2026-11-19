import { UserCheck } from "lucide-react";
import type { Property } from "../PropertyRow";

interface PropertyOwnershipProps {
  property: Property;
  people: { id: string; fullName: string }[];
  owners: {
    id: string;
    personId: string | null;
    companyId: string | null;
    ownershipPercentage: number | string;
    rightType: string;
  }[];
}

export function PropertyOwnership({
  property: _property,
  people,
  owners,
}: PropertyOwnershipProps) {
  return (
    <div className="rounded-lg border border-lucathi-line/40 bg-card/70 p-2.5 text-xs">
      <p className="mb-1 flex items-center gap-1 font-semibold text-lucathi-navy">
        <UserCheck className="size-3.5 text-lucathi-navy" /> Propriedade do Imóvel
      </p>
      {owners.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {owners.map(owner => {
            const person = people.find(p => p.id === owner.personId);
            const rightLabel =
              owner.rightType === "USUFRUTO"
                ? "Usufrutuário(a)"
                : owner.rightType === "NUA_PROPRIEDADE"
                  ? "Nu-proprietário(a)"
                  : "Proprietário(a)";
            const badgeBg =
              owner.rightType === "USUFRUTO"
                ? "bg-lucathi-mist text-lucathi-gray border-lucathi-line"
                : owner.rightType === "NUA_PROPRIEDADE"
                  ? "bg-lucathi-mist text-lucathi-navy border-lucathi-line"
                  : "bg-lucathi-mist text-lucathi-gray border-lucathi-line";
            return (
              <span
                key={owner.id}
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs ${badgeBg}`}
              >
                <span className="font-medium">
                  {person?.fullName || "Pessoa"}
                </span>
                <span>
                  ({owner.ownershipPercentage}% — {rightLabel})
                </span>
              </span>
            );
          })}
        </div>
      ) : (
        <p className="text-lucathi-gray">Nenhuma propriedade registrada.</p>
      )}
    </div>
  );
}
