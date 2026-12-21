import { useProjectAlerts } from "@/features/alerts/useProjectAlerts";
import { trpc } from "@/lib/trpc";
import { computePillarMetrics } from "./computePillarMetrics";
import { PillarRow, ProgressBar } from "./PillarCardPrimitives";

export function ProjectPillarCards({ familyId }: { familyId: string }) {
  const enabled = Boolean(familyId);
  const people = trpc.people.list.useQuery({ familyId }, { enabled });
  const docs = trpc.documents.list.useQuery({ familyId }, { enabled });
  const properties = trpc.properties.list.useQuery({ familyId }, { enabled });
  const companies = trpc.companies.list.useQuery({ familyId }, { enabled });
  const assets = trpc.assets.list.useQuery({ familyId }, { enabled });
  const { counts, redCertidoes } = useProjectAlerts(familyId);

  const isLoading = [people, docs, properties, companies, assets].some(query => query.isLoading);
  const metrics = computePillarMetrics({
    peopleCount: people.data?.length ?? 0, docs: docs.data ?? [], properties: properties.data ?? [],
    companyCount: companies.data?.length ?? 0, assets: assets.data ?? [],
    certRed: redCertidoes.length, certYellow: counts?.amarelo ?? 0, isLoading,
  });

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <p className="font-subtitle text-xs font-semibold uppercase tracking-[0.14em] text-lucathi-gray">Pilar — Due Diligence</p>
          <span className="rounded-lg bg-lucathi-mist px-2.5 py-1 text-xs font-semibold text-lucathi-navy">{metrics.ddBadge}</span>
        </div>
        <ProgressBar value={metrics.progressValue} />
        <div className="mt-4 divide-y divide-lucathi-line/60">
          <PillarRow label="Membros cadastrados" value={metrics.peopleLabel} status={metrics.peopleStatus} />
          <PillarRow label="Documentos entregues" value={metrics.docsLabel} status={metrics.docsStatus} />
          <PillarRow label="Certidões em risco" value={metrics.certLabel} status={metrics.certStatus} />
        </div>
      </section>
      <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
        <p className="font-subtitle text-xs font-semibold uppercase tracking-[0.14em] text-lucathi-gray">Pilar — Patrimônio do Projeto</p>
        <p className="mt-1 text-sm text-lucathi-gray">Visão bruta dos ativos — sem anti-dupla-contagem societária.</p>
        <div className="mt-4 divide-y divide-lucathi-line/60">
          <PillarRow label="Imóveis" value={metrics.propLabel} status={metrics.propStatus} />
          <PillarRow label="Sociedades / Holdings" value={metrics.companyLabel} status={metrics.companyStatus} />
          <PillarRow label="Demais ativos" value={metrics.assetLabel} status={metrics.assetStatus} />
          <PillarRow label="Imóveis em locação" value={metrics.rentalLabel} status={metrics.rentalStatus} />
          <PillarRow label="Cobertura de holding" value={metrics.holdingCoverageLabel} status={metrics.holdingCoverageStatus} />
        </div>
      </section>
    </div>
  );
}
