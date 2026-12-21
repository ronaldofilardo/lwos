import { buildCoreStages, buildLeadStage, buildProposalStage, makeStage } from "./family-timeline-stages";

export type ProcessStageStatus = "CONCLUIDO" | "EM_ANDAMENTO" | "PENDENTE" | "BLOQUEADO";

export type ProcessStage = {
  id: string;
  title: string;
  description: string;
  status: ProcessStageStatus;
  detail: string | null;
  progress: { current: number; total: number } | null;
  at: string | null;
};

export type ProcessTimelineInput = {
  family: { id: string; createdAt: string | Date };
  lead: { id: string; status: "PENDENTE" | "ACEITO" | "RECUSADO"; createdAt: string | Date; reviewedAt?: string | Date | null } | null;
  people: { total: number; hasTitular: boolean };
  patrimony: { properties: number; companies: number; assets: number };
  documents: { total: number; resolved: number };
  lwr: { versions: number };
  proposal: { id: string; status: string; createdAt: string | Date; acceptedAt?: string | Date | null } | null;
  access: { hasClientAccess: boolean; activePortalLinks: number };
};

export type ProcessTimeline = {
  stages: ProcessStage[];
  currentStageId: string;
  overallPercent: number;
};

function stageWeight(entry: ProcessStage): number {
  if (entry.status === "CONCLUIDO") return 1;
  if (entry.status === "EM_ANDAMENTO") return 0.5;
  if (entry.status === "BLOQUEADO") return 0;
  if (entry.progress && entry.progress.total > 0) {
    return Math.min(1, entry.progress.current / entry.progress.total) * 0.75;
  }
  return 0;
}

export function buildProcessTimeline(input: ProcessTimelineInput): ProcessTimeline {
  const accessDone = input.access.hasClientAccess;
  const stages: ProcessStage[] = [
    buildLeadStage(input),
    ...buildCoreStages(input),
    makeStage({
      id: "lwr", title: "Lucathi Wealth Report",
      description: "Apresentação executiva (diagnóstico, fragilidades, estrutura proposta).",
      status: input.lwr.versions > 0 ? "CONCLUIDO" : "PENDENTE",
      detail: input.lwr.versions > 0 ? `${input.lwr.versions} versão(ões) registrada(s).` : "Nenhuma versão do LWR registrada.",
    }),
    buildProposalStage(input.proposal),
    makeStage({
      id: "portal", title: "Portal do cliente",
      description: "Acesso do titular ao portal seguro e trilha de governança.",
      status: accessDone ? "CONCLUIDO" : input.access.activePortalLinks > 0 ? "EM_ANDAMENTO" : "PENDENTE",
      detail: accessDone
        ? "Conta de cliente ativa."
        : input.access.activePortalLinks > 0
          ? `${input.access.activePortalLinks} link(s) de portal ativo(s) — aguardando 1º acesso.`
          : "Nenhum acesso de cliente liberado.",
    }),
  ];

  const currentStage = stages.find(entry => entry.status !== "CONCLUIDO") ?? stages[stages.length - 1]!;
  const overallPercent = stages.length === 0
    ? 0
    : Math.round((stages.reduce((sum, entry) => sum + stageWeight(entry), 0) / stages.length) * 100);

  return { stages, currentStageId: currentStage.id, overallPercent };
}
