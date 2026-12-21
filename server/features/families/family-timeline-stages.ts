import type { ProcessStage, ProcessStageStatus, ProcessTimelineInput } from "./family-timeline";

const iso = (value: string | Date | null | undefined): string | null =>
  value ? new Date(value).toISOString() : null;

export function makeStage(
  partial: Omit<ProcessStage, "progress" | "at" | "detail"> & {
    detail?: string | null;
    progress?: { current: number; total: number } | null;
    at?: string | Date | null;
  }
): ProcessStage {
  return { ...partial, detail: partial.detail ?? null, progress: partial.progress ?? null, at: iso(partial.at) };
}

function docDetail(documents: ProcessTimelineInput["documents"]): string {
  if (!documents.total) return "Nenhum requisito documental aberto.";
  return `${documents.resolved}/${documents.total} requisitos resolvidos (validados ou dispensados).`;
}

function patrimonyDetail(patrimony: ProcessTimelineInput["patrimony"]): string {
  const parts: string[] = [];
  if (patrimony.properties) parts.push(`${patrimony.properties} imóvel(is)`);
  if (patrimony.companies) parts.push(`${patrimony.companies} sociedade(s)`);
  if (patrimony.assets) parts.push(`${patrimony.assets} ativo(s)`);
  return parts.length ? parts.join(" · ") : "Nenhum bem mapeado ainda.";
}

const PROPOSAL_LABELS: Record<string, string> = {
  RASCUNHO: "Rascunho", ENVIADA: "Enviada", ACEITA: "Aceita",
  CONTRAPROPOSTA_RECEBIDA: "Contraproposta recebida", RECUSADA: "Recusada",
};

export function buildLeadStage(input: ProcessTimelineInput): ProcessStage {
  if (!input.lead) {
    return makeStage({
      id: "interesse", title: "Interesse & triagem",
      description: "Cadastro público do interessado e análise do sócio.",
      status: "CONCLUIDO", detail: "Caso aberto sem lead público (criação direta pela equipe).",
      at: input.family.createdAt,
    });
  }
  const accepted = input.lead.status === "ACEITO";
  const rejected = input.lead.status === "RECUSADO";
  return makeStage({
    id: "interesse", title: "Interesse & triagem",
    description: "Cadastro público do interessado e análise do sócio.",
    status: accepted ? "CONCLUIDO" : rejected ? "BLOQUEADO" : "EM_ANDAMENTO",
    detail: accepted ? "Lead aceito — caso familiar gerado." : rejected ? "Lead recusado." : "Aguardando análise do sócio.",
    at: accepted ? (input.lead.reviewedAt ?? input.lead.createdAt) : input.lead.createdAt,
  });
}

export function buildCoreStages(input: ProcessTimelineInput): ProcessStage[] {
  const peopleDone = input.people.hasTitular && input.people.total >= 1;
  const assetsMapped = input.patrimony.properties + input.patrimony.companies + input.patrimony.assets;
  const docsDone = input.documents.total > 0 && input.documents.resolved >= input.documents.total;
  return [
    makeStage({
      id: "abertura", title: "Abertura do caso",
      description: "Família e projeto criados; situação conjugal e regime registrados.",
      status: "CONCLUIDO", detail: "Caso familiar ativo.", at: input.family.createdAt,
    }),
    makeStage({
      id: "familia", title: "Núcleo familiar",
      description: "Titular definido e membros (cônjuge, filhos, netos) cadastrados.",
      status: peopleDone ? "CONCLUIDO" : input.people.total > 0 ? "EM_ANDAMENTO" : "PENDENTE",
      detail: !input.people.total ? "Nenhuma pessoa vinculada." : input.people.hasTitular ? `${input.people.total} pessoa(s) · titular definido.` : `${input.people.total} pessoa(s) · defina o titular.`,
      progress: { current: input.people.hasTitular ? 1 : 0, total: 1 },
    }),
    makeStage({
      id: "patrimonio", title: "Due diligence patrimonial",
      description: "Imóveis, holdings/sociedades e demais ativos sob mapeamento.",
      status: assetsMapped > 0 ? "EM_ANDAMENTO" : "PENDENTE",
      detail: assetsMapped > 0 ? `${patrimonyDetail(input.patrimony)} — continue o mapeamento na aba Due Diligence.` : "Nenhum bem mapeado ainda.",
    }),
    makeStage({
      id: "documentos", title: "Matriz documental",
      description: "Coleta, análise e dispensas dos requisitos por membro, imóvel e sociedade.",
      status: input.documents.total === 0 ? "PENDENTE" : docsDone ? "CONCLUIDO" : input.documents.resolved > 0 ? "EM_ANDAMENTO" : "PENDENTE",
      detail: docDetail(input.documents),
      progress: { current: input.documents.resolved, total: input.documents.total },
    }),
  ];
}

export function buildProposalStage(proposal: ProcessTimelineInput["proposal"]): ProcessStage {
  if (!proposal) {
    return makeStage({
      id: "proposta", title: "Proposta financeira",
      description: "Escopo, valor e eventual contraproposta da consultoria.",
      status: "PENDENTE", detail: "Nenhuma proposta registrada.",
    });
  }
  const statusMap: Record<string, ProcessStageStatus> = { ACEITA: "CONCLUIDO", RECUSADA: "BLOQUEADO", RASCUNHO: "PENDENTE" };
  const detailMap: Record<string, string> = {
    ACEITA: "Proposta aceita pelo cliente.", RECUSADA: "Proposta recusada.",
    CONTRAPROPOSTA_RECEBIDA: "Contraproposta aguardando decisão do sócio.",
  };
  return makeStage({
    id: "proposta", title: "Proposta financeira",
    description: "Escopo, valor e eventual contraproposta da consultoria.",
    status: statusMap[proposal.status] ?? "EM_ANDAMENTO",
    detail: detailMap[proposal.status] ?? `Status: ${PROPOSAL_LABELS[proposal.status] ?? proposal.status}.`,
    at: proposal.status === "ACEITA" ? (proposal.acceptedAt ?? proposal.createdAt) : proposal.createdAt,
  });
}
