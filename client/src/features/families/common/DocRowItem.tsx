import { CheckCircle2, CircleDashed, EyeOff, AlertCircle, Ban } from "lucide-react";

function statusInfo(status: string): {
  label: string;
  icon: typeof CheckCircle2;
  iconClass: string;
  resolved: boolean;
} {
  switch (status) {
    case "VALIDADO":
      return { label: "Validado", icon: CheckCircle2, iconClass: "text-status-success-text", resolved: true };
    case "DISPENSADO":
      return { label: "Dispensado", icon: EyeOff, iconClass: "text-status-neutral-text", resolved: true };
    case "NAO_POSSUI":
      return { label: "Não possui", icon: Ban, iconClass: "text-status-neutral-text", resolved: true };
    case "REJEITADO":
      return { label: "Rejeitado", icon: AlertCircle, iconClass: "text-status-danger-text", resolved: false };
    case "RECEBIDO_EM_ANALISE":
      return { label: "Em análise", icon: CircleDashed, iconClass: "text-status-info-text", resolved: false };
    default:
      return { label: "Pendente", icon: CircleDashed, iconClass: "text-status-warning-text", resolved: false };
  }
}

interface DocRowItemProps {
  doc: {
    id: string;
    entityType: string;
    entityId: string;
    category: string;
    status: string;
    rejectionReason: string | null;
    dispensationReason: string | null;
  };
  personName?: string;
}

export function DocRowItem({ doc, personName }: DocRowItemProps) {
  const statusMeta = statusInfo(doc.status);
  const Icon = statusMeta.icon;

  return (
    <li
      className={`flex items-start gap-2 rounded-lg border px-3 py-2 ${
        statusMeta.resolved
          ? "border-lucathi-line/60 bg-card/60 opacity-55"
          : doc.status === "REJEITADO"
            ? "border-status-danger-border bg-status-danger-bg/60"
            : "border-lucathi-navy/20 bg-card"
      }`}
      title={statusMeta.resolved ? "Concluído — item opaco" : undefined}
    >
      <Icon className={`mt-0.5 size-4 shrink-0 ${statusMeta.iconClass}`} />
      <div className="min-w-0 flex-1">
        <p className={`truncate text-xs font-medium ${statusMeta.resolved ? "text-lucathi-gray" : "text-lucathi-navy"}`}>
          {doc.category}
          {personName ? <span className="ml-1.5 font-normal text-lucathi-gray">· {personName}</span> : null}
        </p>
        {doc.status === "REJEITADO" && doc.rejectionReason ? (
          <p className="mt-0.5 truncate text-[11px] text-status-danger-text">{doc.rejectionReason}</p>
        ) : null}
        {doc.status === "DISPENSADO" && doc.dispensationReason ? (
          <p className="mt-0.5 truncate text-[11px] text-status-neutral-text">{doc.dispensationReason}</p>
        ) : null}
      </div>
      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-lucathi-gray font-subtitle">
        {statusMeta.label}
      </span>
    </li>
  );
}