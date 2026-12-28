import { CheckCircle2, Circle, XCircle } from "lucide-react";

export function ProgressBar({ value }: { value: number }) {
  const pct = Math.min(100, Math.max(0, Math.round(value)));
  const color = pct === 100 ? "bg-status-success-text" : pct >= 60 ? "bg-lucathi-navy" : "bg-status-warning-text";
  return (
    <div className="mt-2 h-1.5 w-full rounded-full bg-lucathi-line">
      <div className={`h-1.5 rounded-full transition-opacity ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function PillarRow({ label, value, status }: { label: string; value: string; status: "ok" | "warn" | "empty" }) {
  return (
    <div className="flex items-center justify-between gap-2 py-1.5">
      <span className="text-sm text-lucathi-gray">{label}</span>
      <span className="flex items-center gap-1.5">
        {status === "ok" ? (
          <CheckCircle2 className="size-3.5 shrink-0 text-status-success-text" />
        ) : status === "warn" ? (
          <XCircle className="size-3.5 shrink-0 text-status-danger-text" />
        ) : (
          <Circle className="size-3.5 shrink-0 text-lucathi-line" />
        )}
        <span className="text-sm font-medium text-lucathi-navy">{value}</span>
      </span>
    </div>
  );
}
