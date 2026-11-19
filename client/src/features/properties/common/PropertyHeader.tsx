import { KeyRound, Pencil, Sparkles, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { matriculaAlert } from "../propertyMatriculaAlert";
import type { Property } from "../PropertyRow";

interface PropertyHeaderProps {
  property: Property;
  documents: readonly {
    entityType: string;
    entityId: string;
    category: string;
    status: string;
  }[];
  hasUsufruto: boolean;
  hasNuaPropriedade: boolean;
  registrationAlert: ReturnType<typeof matriculaAlert>;
  onEdit: () => void;
  onDelete: () => void;
}

const kindLabels: Record<string, string> = {
  URBANO: "Urbano",
  RURAL: "Rural",
};

const utilityLabels: Record<string, string> = {
  PROPRIO_USO: "Próprio uso",
  LOCADO: "Locado",
  ARRENDADO: "Arrendado",
  DESOCUPADO: "Desocupado",
  PENDENTE: "Utilidade pendente",
};

export function PropertyHeader({
  property,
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

  const matriculaPending = registrationAlert.level !== "NENHUM";

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
      <div>
        {/* Nome + badges de alerta e usufruto */}
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-semibold text-lucathi-navy">
            {property.description}
          </p>

          {/* Badge Pendente / Recebido — substitui o ícone "!" */}
          {matriculaPending ? (
            <span className="inline-flex items-center rounded-full border border-status-warning-text/40 bg-status-warning-bg px-2 py-0.5 text-xs font-semibold text-status-warning-text">
              Pendente
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full border border-status-success-text/40 bg-status-success-bg px-2 py-0.5 text-xs font-semibold text-status-success-text">
              Recebido
            </span>
          )}

          {hasUsufruto ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-lucathi-line bg-lucathi-mist px-2 py-0.5 text-xs font-semibold text-lucathi-gray">
              <Sparkles className="size-3" /> Usufruto Declarado
            </span>
          ) : null}
          {hasNuaPropriedade ? (
            <span className="inline-flex items-center gap-1 rounded-full border border-lucathi-line bg-lucathi-mist px-2 py-0.5 text-xs font-semibold text-lucathi-navy">
              <KeyRound className="size-3" /> Nua-Propriedade
            </span>
          ) : null}
        </div>

        {/* Localização */}
        <p className="mt-0.5 text-xs text-lucathi-gray">
          {property.uf ? `${property.uf} · ` : ""}
          {property.propertyCity}
          {property.cep ? ` (CEP ${property.cep})` : ""}
        </p>

        {/* Matrícula ou doc alternativo */}
        {property.hasRegistration !== false ? (
          <p className="mt-0.5 text-xs text-lucathi-gray">
            Matrícula: {property.registrationNumber || "Em análise"}
          </p>
        ) : (
          <p className="mt-0.5 text-xs font-medium text-status-warning-text">
            Sem Matrícula (Doc:{" "}
            {property.alternativeDocType
              ? docTypeLabels[property.alternativeDocType] ||
                property.alternativeDocType
              : "Doc Alternativo"}
            {property.noRegistrationReason
              ? ` · Motivo: ${property.noRegistrationReason}`
              : ""}
            )
          </p>
        )}

        {/* Tipo (urbano/rural) e utilidade */}
        <p className="mt-0.5 text-xs text-lucathi-gray">
          {[
            property.kind ? kindLabels[property.kind] ?? property.kind : null,
            property.utility
              ? utilityLabels[property.utility] ?? property.utility
              : null,
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>

        {/* Laudêmio em vermelho quando configurado */}
        {property.hasLaudemio ? (
          <p className="mt-0.5 text-xs font-semibold text-status-danger-text">
            Laudêmio/Aforamento{" "}
            {property.laudemioRate
              ? `(${property.laudemioRate}%)`
              : ""}
          </p>
        ) : null}

        {/* Observação */}
        {property.notes ? (
          <p className="mt-0.5 text-xs text-lucathi-gray">
            <span className="font-medium text-lucathi-navy">Obs.:</span>{" "}
            {property.notes}
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={onEdit}
          aria-label={`Editar imóvel ${property.description}`}
        >
          <Pencil className="size-3.5" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onDelete}
          aria-label={`Excluir imóvel ${property.description}`}
        >
          <Trash2 className="size-3.5" />
        </Button>
      </div>
    </div>
  );
}
