import { KeyRound, Pencil, ShieldAlert, Sparkles, Trash2, Circle, TriangleAlert, OctagonAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AlertIndicator } from "@/features/alerts/AlertIndicator";
import { matriculaAlert } from "./propertyMatriculaAlert";
import { EncumbranceBadge } from "./common/EncumbranceBadge";
import { buildEncumbranceView } from "../propertyCardView";
import { encumbranceSeverity, type EncumbranceSeverity } from "../types";
import type { Property } from "../PropertyRow";

interface PropertyHeaderProps {
  property: Property;
  documents: readonly { entityType: string; entityId: string; category: string; status: string }[];
  hasUsufruto: boolean;
  hasNuaPropriedade: boolean;
  registrationAlert: ReturnType<typeof matriculaAlert>;
  onEdit: () => void;
  onDelete: () => void;
}

const severityStyles: Record<
  EncumbranceSeverity,
  { badge: string; Icon: typeof ShieldAlert }
> = {
  verde: {
    badge: "bg-status-success-bg text-status-success-text border-status-success-border",
    Icon: Circle,
  },
  amarelo: {
    badge: "bg-status-warning-bg text-status-warning-text border-status-warning-border",
    Icon: TriangleAlert,
  },
  vermelho: {
    badge: "bg-status-danger-bg text-status-danger-text border-status-danger-border",
    Icon: OctagonAlert,
  },
};

export function PropertyHeader({
  property,
  documents,
  hasUsufruto,
  hasNuaPropriedade,
  registrationAlert,
  onEdit,
  onDelete,
}: PropertyHeaderProps) {
  const docTypeLabels: Record<string, string> = {
    ESCRITURA_PUBLICA: "Escritura Pública",
    CONTRATO_COMPRA_VENDA: "Contrato de Compra e Venda",
  };

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-lucathi-navy">{property.description}</p>
          <AlertIndicator level={registrationAlert.level} reasons={registrationAlert.reasons} />
          {hasUsufruto ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-lucathi-mist px-2 py-0.5 text-xs font-semibold text-lucathi-gray border border-lucathi-line">
              <Sparkles className="size-3" /> Usufruto Declarado
            </span>
          ) : null}
          {hasNuaPropriedade ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-lucathi-mist px-2 py-0.5 text-xs font-semibold text-lucathi-navy border border-lucathi-line">
              <KeyRound className="size-3" /> Nua-Propriedade
            </span>
          ) : null}
        </div>

        <p className="mt-0.5 text-xs text-lucathi-gray">
          {property.uf ? `${property.uf} · ` : ""}{property.propertyCity}
          {property.cep ? ` (CEP ${property.cep})` : ""}
        </p>

        {property.hasRegistration !== false ? (
          <p className="mt-0.5 text-xs text-lucathi-gray">
            Matrícula: {property.registrationNumber || "Em análise"}
          </p>
        ) : (
          <p className="mt-0.5 text-xs font-medium text-status-warning-text">
            Sem Matrícula (Doc:{" "}
            {property.alternativeDocType
              ? docTypeLabels[property.alternativeDocType] || property.alternativeDocType
              : "Doc Alternativo"}
            {property.noRegistrationReason ? ` · Motivo: ${property.noRegistrationReason}` : ""}
            )
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onClick={onEdit} aria-label={`Editar imóvel ${property.description}`}>
          <Pencil className="size-3.5" />
        </Button>
        <Button variant="outline" size="sm" onClick={onDelete} aria-label={`Excluir imóvel ${property.description}`}>
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}