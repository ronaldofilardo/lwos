import { CheckCircle2, MessageSquare, XCircle, Handshake } from "lucide-react";

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  switch (status) {
    case "ACEITA":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-status-success-bg px-2.5 py-0.5 text-xs font-semibold text-status-success-text">
          <CheckCircle2 className="size-3.5" /> Proposta Aceita
        </span>
      );
    case "CONTRAPROPOSTA_RECEBIDA":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-status-warning-bg px-2.5 py-0.5 text-xs font-semibold text-status-warning-text">
          <MessageSquare className="size-3.5" /> Contraproposta em Análise
        </span>
      );
    case "RECUSADA":
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-status-danger-bg px-2.5 py-0.5 text-xs font-semibold text-status-danger-text">
          <XCircle className="size-3.5" /> Recusada
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-status-info-bg px-2.5 py-0.5 text-xs font-semibold text-status-info-text">
          <Handshake className="size-3.5" /> Proposta Aberta
        </span>
      );
  }
}