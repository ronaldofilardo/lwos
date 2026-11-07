import { Circle, TriangleAlert, OctagonAlert, ShieldAlert } from "lucide-react";
import { buildEncumbranceView } from "../propertyCardView";
import { encumbranceSeverity, type EncumbranceSeverity } from "../types";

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

interface EncumbranceBadgeProps {
  value: string | null | undefined;
}

export function EncumbranceBadge({ value }: EncumbranceBadgeProps) {
  const { severity, statusLabel } = buildEncumbranceView(value, null);
  if (!severity) {
    return <span className="text-xs text-lucathi-gray">{statusLabel}</span>;
  }
  const { badge, Icon } = severityStyles[severity];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold shadow-sm ${badge}`}
    >
      <Icon className="size-3.5" />
      {statusLabel}
    </span>
  );
}