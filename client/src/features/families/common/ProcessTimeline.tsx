import { trpc } from "@/lib/trpc";
import { ProcessStageNode } from "./ProcessStageNode";

export function ProcessTimeline({ familyId }: { familyId: string }) {
  const timeline = trpc.families.timeline.useQuery({ familyId }, { enabled: Boolean(familyId) });

  if (timeline.isLoading) {
    return (
      <div className="rounded-2xl border border-lucathi-line bg-card p-6">
        <p className="text-sm text-lucathi-gray">Carregando linha do tempo…</p>
      </div>
    );
  }
  if (timeline.error || !timeline.data) {
    return (
      <div className="rounded-2xl border border-lucathi-line bg-card p-6">
        <p className="text-sm text-lucathi-gray">Não foi possível carregar a timeline do processo.</p>
      </div>
    );
  }

  const { stages, currentStageId, overallPercent } = timeline.data;
  const current = stages.find(stage => stage.id === currentStageId);

  return (
    <section className="space-y-4 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-lucathi-gray">Visão Unificada Completa</p>
        <div className="min-w-[10rem] rounded-xl bg-lucathi-mist px-4 py-3 text-center">
          <p className="text-2xl font-semibold text-lucathi-navy">{overallPercent}%</p>
          <p className="text-[11px] uppercase tracking-wider text-lucathi-gray">Progresso global</p>
        </div>
      </header>
      {current ? (
        <div className="rounded-xl border border-lucathi-navy/15 bg-lucathi-navy/5 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-lucathi-gray">Momento atual</p>
          <p className="mt-0.5 text-sm font-medium text-lucathi-navy">{current.title}{current.detail ? ` — ${current.detail}` : ""}</p>
        </div>
      ) : null}
      <ol className="mt-2">
        {stages.map(stage => <ProcessStageNode key={stage.id} stage={stage} />)}
      </ol>
    </section>
  );
}
