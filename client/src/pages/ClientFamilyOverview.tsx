import { useState } from "react";
import { ArrowRight, FileStack, FolderKanban, Stamp, UsersRound, type LucideIcon } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { summarizeCertidoes, summarizeClientDocuments } from "@/features/families/client/clientFamilyStats";
import { ProcessTimeline } from "@/features/families/common/ProcessTimeline";
import { trpc } from "@/lib/trpc";
import { ActionRequiredList } from "./ActionRequiredList";

function MetricCard({ label, value, icon: Icon, highlight = false }: { label: string; value: string; icon: LucideIcon; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl border p-6 ${highlight ? "border-lucathi-navy/30 bg-lucathi-navy/5" : "border-lucathi-line bg-card"}`}>
      <div className="flex items-center gap-3">
        <Icon className="size-6 text-lucathi-navy" />
        <div>
          <p className="font-subtitle text-xs font-semibold uppercase tracking-[0.12em] text-lucathi-gray">{label}</p>
          <p className="font-display text-3xl text-lucathi-navy">{value}</p>
        </div>
      </div>
    </div>
  );
}

export function ClientFamilyOverview({ family }: { family: { id: string; name: string } }) {
  const familyId = family.id;
  const [activeTab, setActiveTab] = useState<"geral" | "timeline">("geral");
  const people = trpc.people.list.useQuery({ familyId });
  const documents = trpc.documents.list.useQuery({ familyId });
  const properties = trpc.properties.list.useQuery({ familyId });
  const companies = trpc.companies.list.useQuery({ familyId });
  const assets = trpc.assets.list.useQuery({ familyId });
  const certidoes = trpc.certidoes.list.useQuery({ familyId });
  const timeline = trpc.families.timeline.useQuery({ familyId });

  const docStats = summarizeClientDocuments(documents.data ?? []);
  const certStats = summarizeCertidoes(certidoes.data ?? []);
  const percent = timeline.data?.overallPercent;
  const tabClass = (active: boolean) =>
    `w-full rounded-lg px-4 py-3 text-left text-sm font-medium transition-colors ${active ? "bg-primary text-primary-foreground" : "text-lucathi-gray hover:bg-lucathi-mist hover:text-lucathi-navy"}`;

  return (
    <section className="space-y-8">
      <header className="rounded-2xl bg-lucathi-deep p-7 text-white shadow-lg">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-subtitle text-xs font-semibold uppercase tracking-[0.16em] text-white/65">Acesso do titular</p>
            <h1 className="mt-2 font-display text-4xl">{family.name}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {typeof percent === "number" && (
              <div className="rounded-2xl bg-card/10 px-4 py-2.5 text-center backdrop-blur-sm">
                <p className="text-xl font-semibold text-white">{percent}%</p>
                <p className="font-subtitle text-[11px] uppercase tracking-wider text-white/60">Progresso</p>
              </div>
            )}
            <Button asChild className="bg-card text-foreground hover:bg-lucathi-mist">
              <Link href={`/minha-familia/${family.id}`}>Abrir minha família <ArrowRight className="ml-2 size-4" /></Link>
            </Button>
          </div>
        </div>
      </header>
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-1">
          <button type="button" onClick={() => setActiveTab("geral")} className={tabClass(activeTab === "geral")}>Visão Geral</button>
          <button type="button" onClick={() => setActiveTab("timeline")} className={tabClass(activeTab === "timeline")}>Visão Unificada Completa</button>
        </aside>
        <div className="min-w-0">
          {activeTab === "geral" ? (
            <div className="space-y-8">
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                <MetricCard label="Precisam da sua ação" value={String(docStats.actionRequired)} icon={FileStack} highlight={docStats.actionRequired > 0} />
                <MetricCard label="Em análise da Lucathi" value={String(docStats.inAnalysis)} icon={FolderKanban} />
                <MetricCard label="Documentos resolvidos" value={`${docStats.resolved}/${docStats.total}`} icon={UsersRound} />
                <MetricCard label="Certidões vencidas" value={String(certStats.expired)} icon={Stamp} highlight={certStats.expired > 0} />
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full border border-lucathi-line bg-card px-3 py-1 text-sm text-lucathi-gray">Pessoas: <strong className="text-lucathi-navy">{people.data?.length ?? "—"}</strong></span>
                <span className="rounded-full border border-lucathi-line bg-card px-3 py-1 text-sm text-lucathi-gray">Imóveis: <strong className="text-lucathi-navy">{properties.data?.length ?? "—"}</strong></span>
                <span className="rounded-full border border-lucathi-line bg-card px-3 py-1 text-sm text-lucathi-gray">Sociedades: <strong className="text-lucathi-navy">{companies.data?.length ?? "—"}</strong></span>
                <span className="rounded-full border border-lucathi-line bg-card px-3 py-1 text-sm text-lucathi-gray">Demais ativos: <strong className="text-lucathi-navy">{assets.data?.length ?? "—"}</strong></span>
                <span className="rounded-full border border-lucathi-line bg-card px-3 py-1 text-sm text-lucathi-gray">Certidões pendentes: <strong className="text-lucathi-navy">{certStats.pending}</strong></span>
              </div>
              <ActionRequiredList familyId={familyId} />
            </div>
          ) : (
            <ProcessTimeline familyId={familyId} />
          )}
        </div>
      </div>
    </section>
  );
}
