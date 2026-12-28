import { CheckCircle2, FileEdit, Handshake, MessageSquare, Send, XCircle, type LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type ProposalStatus = "RASCUNHO" | "ENVIADA" | "ACEITA" | "CONTRAPROPOSTA_RECEBIDA" | "RECUSADA";

interface StatusConfig {
  label: string;
  className: string;
  icon: LucideIcon;
}

const STATUS_MAP: Record<ProposalStatus, StatusConfig> = {
  RASCUNHO: {
    label: "Rascunho",
    className: "border-status-neutral-border bg-status-neutral-bg text-status-neutral-text",
    icon: FileEdit,
  },
  ENVIADA: {
    label: "Enviada",
    className: "border-status-info-border bg-status-info-bg text-status-info-text",
    icon: Send,
  },
  ACEITA: {
    label: "Proposta aceita",
    className: "border-status-success-border bg-status-success-bg text-status-success-text",
    icon: CheckCircle2,
  },
  CONTRAPROPOSTA_RECEBIDA: {
    label: "Contraproposta em análise",
    className: "border-status-warning-border bg-status-warning-bg text-status-warning-text",
    icon: MessageSquare,
  },
  RECUSADA: {
    label: "Recusada",
    className: "border-status-danger-border bg-status-danger-bg text-status-danger-text",
    icon: XCircle,
  },
};

export function StatusBadge({ status }: { status: string }) {
  const config = STATUS_MAP[status as ProposalStatus];
  if (!config) {
    return (
      <Badge className="inline-flex items-center gap-1 rounded-full border border-status-neutral-border bg-status-neutral-bg px-2.5 py-0.5 text-xs font-medium text-status-neutral-text">
        <Handshake className="size-3.5" aria-hidden="true" /> {status}
      </Badge>
    );
  }
  const Icon = config.icon;
  return (
    <Badge className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${config.className}`}>
      <Icon className="size-3.5" aria-hidden="true" /> {config.label}
    </Badge>
  );
}