import { ShieldAlert } from "lucide-react";
import { EncumbranceBadge } from "./EncumbranceBadge";
import { buildEncumbranceView } from "../propertyCardView";
import { encumbranceSeverity } from "../types";
import type { Property } from "../PropertyRow";

interface PropertyEncumbrancesProps {
  property: Property;
}

export function PropertyEncumbrances({ property }: PropertyEncumbrancesProps) {
  const severity = encumbranceSeverity(property.encumbranceType);
  const encumbrance = buildEncumbranceView(property.encumbranceType, property.encumbranceNote);

  return (
    <div className="rounded-lg border border-lucathi-line/40 bg-card/70 p-2.5 text-xs">
      <p className="mb-1 flex items-center gap-1 font-semibold text-lucathi-navy">
        <ShieldAlert
          className={`size-3.5 ${
            severity === "vermelho"
              ? "text-status-danger-text"
              : severity === "amarelo"
                ? "text-status-warning-text"
                : "text-lucathi-navy"
          }`}
        /> Gravames
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <EncumbranceBadge value={property.encumbranceType} />
      </div>
      {encumbrance.note ? (
        <p className="mt-1.5 text-lucathi-gray">
          <span className="font-medium text-lucathi-navy">Observação do gravame:</span> {encumbrance.note}
        </p>
      ) : null}
    </div>
  );
}