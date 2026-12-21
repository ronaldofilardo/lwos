import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { matriculaAlert } from "../propertyMatriculaAlert";
import type { Property } from "../PropertyRow";
import { PropertyHeaderBadges } from "./PropertyHeaderBadges";

interface PropertyHeaderProps {
  property: Property;
  documents: readonly { entityType: string; entityId: string; category: string; status: string }[];
  hasUsufruto: boolean; hasNuaPropriedade: boolean;
  registrationAlert: ReturnType<typeof matriculaAlert>;
  onEdit: () => void; onDelete: () => void;
}

const kindLabels: Record<string, string> = { URBANO: "Urbano", RURAL: "Rural" };
const utilityLabels: Record<string, string> = {
  PROPRIO_USO: "Próprio uso", LOCADO: "Locado", ARRENDADO: "Arrendado",
  DESOCUPADO: "Desocupado", PENDENTE: "Utilidade pendente",
};
const docTypeLabels: Record<string, string> = {
  ESCRITURA_PUBLICA: "Escritura Pública",
  CONTRATO_COMPRA_VENDA: "Contrato de Compra e Venda",
};

function PropertyRegistrationLine({ property }: { property: Property }) {
  if (property.hasRegistration !== false) {
    return <p className="mt-0.5 text-xs text-lucathi-gray">Matrícula: {property.registrationNumber || "Em análise"}</p>;
  }
  const altLabel = property.alternativeDocType ? docTypeLabels[property.alternativeDocType] || property.alternativeDocType : "Doc Alternativo";
  return (
    <p className="mt-0.5 text-xs font-medium text-status-warning-text">
      Sem Matrícula (Doc: {altLabel}{property.noRegistrationReason ? ` · Motivo: ${property.noRegistrationReason}` : ""})
    </p>
  );
}

export function PropertyHeader({
  property, hasUsufruto, hasNuaPropriedade, registrationAlert, onEdit, onDelete,
}: PropertyHeaderProps) {
  const kindUtility = [
    property.kind ? kindLabels[property.kind] ?? property.kind : null,
    property.utility ? utilityLabels[property.utility] ?? property.utility : null,
  ].filter(Boolean).join(" · ");

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <PropertyHeaderBadges
          description={property.description} matriculaPending={registrationAlert.level !== "NENHUM"}
          hasUsufruto={hasUsufruto} hasNuaPropriedade={hasNuaPropriedade}
        />
        <p className="mt-0.5 text-xs text-lucathi-gray">
          {property.uf ? `${property.uf} · ` : ""}{property.propertyCity}{property.cep ? ` (CEP ${property.cep})` : ""}
        </p>
        <PropertyRegistrationLine property={property} />
        <p className="mt-0.5 text-xs text-lucathi-gray">{kindUtility}</p>
        {property.hasLaudemio ? (
          <p className="mt-0.5 text-xs font-semibold text-status-danger-text">
            Laudêmio/Aforamento {property.laudemioRate ? `(${property.laudemioRate}%)` : ""}
          </p>
        ) : null}
        {property.notes ? (
          <p className="mt-0.5 text-xs text-lucathi-gray">
            <span className="font-medium text-lucathi-navy">Obs.:</span> {property.notes}
          </p>
        ) : null}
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
