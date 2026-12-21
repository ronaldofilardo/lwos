import { CircleAlert, FileStack, Landmark, UsersRound } from "lucide-react";
import { useProjectAlerts } from "@/features/alerts/useProjectAlerts";
import { trpc } from "@/lib/trpc";
import { computeProjectKpis } from "./computeProjectKpis";

const VARIANT_CLASSES = {
  alert: { box: "border-status-danger-border bg-status-danger-bg", text: "text-status-danger-text" },
  ok: { box: "border-status-success-border bg-status-success-bg", text: "text-status-success-text" },
  default: { box: "border-lucathi-line bg-card", text: "text-lucathi-navy" },
};

function KpiCard({ icon: Icon, label, value, sub, variant = "default" }: {
  icon: React.ElementType; label: string; value: string; sub: string; variant?: "default" | "alert" | "ok";
}) {
  const tone = VARIANT_CLASSES[variant];
  return (
    <div className={`flex items-start gap-3 rounded-2xl border p-4 shadow-sm ${tone.box}`}>
      <span className="mt-0.5 rounded-xl bg-lucathi-mist p-2"><Icon className="size-4 text-lucathi-navy" /></span>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lucathi-gray">{label}</p>
        <p className={`mt-0.5 text-xl font-semibold tabular-nums ${tone.text}`}>{value}</p>
        <p className="mt-0.5 text-xs text-lucathi-gray">{sub}</p>
      </div>
    </div>
  );
}

export function ProjectKpiGrid({ familyId }: { familyId: string }) {
  const enabled = Boolean(familyId);
  const people = trpc.people.list.useQuery({ familyId }, { enabled });
  const properties = trpc.properties.list.useQuery({ familyId }, { enabled });
  const companies = trpc.companies.list.useQuery({ familyId }, { enabled });
  const assets = trpc.assets.list.useQuery({ familyId }, { enabled });
  const docs = trpc.documents.list.useQuery({ familyId }, { enabled });
  const { counts, loading: alertsLoading } = useProjectAlerts(familyId);

  const kpis = computeProjectKpis({
    properties: properties.data ?? [], companies: companies.data ?? [],
    assets: assets.data ?? [], documents: docs.data ?? [],
    counts, alertsLoading,
    wealthLoading: properties.isLoading || companies.isLoading || assets.isLoading,
    docsLoading: docs.isLoading,
  });

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard icon={UsersRound} label="Membros da família" value={people.isLoading ? "—" : String(people.data?.length ?? 0)} sub="pessoas cadastradas no projeto" />
      <KpiCard icon={Landmark} label="Patrimônio total" value={kpis.wealthValue} sub={kpis.wealthSub} />
      <KpiCard icon={FileStack} label="Documentos" value={kpis.docsValue} sub={kpis.docsSub} variant={kpis.docsVariant} />
      <KpiCard icon={CircleAlert} label="Alertas abertos" value={kpis.alertValue} sub={kpis.alertSub} variant={kpis.alertVariant} />
    </div>
  );
}
