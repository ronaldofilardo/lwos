import type { LucideIcon } from "lucide-react";

type MetricCardProps = {
  label: string;
  value: string;
  detail?: string;
  icon?: LucideIcon;
  highlight?: boolean;
};

export function MetricCard({ label, value, detail, icon: Icon, highlight = false }: MetricCardProps) {
  return (
    <article className={`rounded-2xl border p-5 shadow-sm ${highlight ? "border-lucathi-navy/30 bg-lucathi-navy/5" : "border-lucathi-line bg-card"}`}>
      <div className={Icon ? "flex items-center gap-3" : undefined}>
        {Icon ? <Icon className="size-6 shrink-0 text-lucathi-navy" aria-hidden="true" /> : null}
        <div>
          <p className="text-xs font-medium text-lucathi-gray">{label}</p>
          <p className={`${Icon ? "mt-1" : "mt-3"} font-display text-3xl text-lucathi-navy tabular-nums`}>{value}</p>
          {detail ? <p className="mt-2 text-sm text-lucathi-gray">{detail}</p> : null}
        </div>
      </div>
    </article>
  );
}
