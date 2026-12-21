import { describe, expect, it } from "vitest";
import { buildProcessTimeline, type ProcessTimelineInput } from "./family-timeline";

const base: ProcessTimelineInput = {
  family: { id: "fam-1", createdAt: "2026-01-01T10:00:00.000Z" },
  lead: { id: "lead-1", status: "ACEITO", createdAt: "2025-12-20T10:00:00.000Z", reviewedAt: "2025-12-21T10:00:00.000Z" },
  people: { total: 3, hasTitular: true },
  patrimony: { properties: 2, companies: 1, assets: 0 },
  documents: { total: 10, resolved: 4 },
  lwr: { versions: 1 },
  proposal: { id: "prop-1", status: "ENVIADA", createdAt: "2026-02-01T10:00:00.000Z" },
  access: { hasClientAccess: false, activePortalLinks: 1 },
};

const stageStatuses = (input: ProcessTimelineInput) =>
  Object.fromEntries(buildProcessTimeline(input).stages.map(stage => [stage.id, stage.status]));

describe("buildProcessTimeline", () => {
  it("monta as 8 etapas do interesse ao portal em ordem", () => {
    const timeline = buildProcessTimeline(base);
    expect(timeline.stages.map(stage => stage.id)).toEqual([
      "interesse", "abertura", "familia", "patrimonio", "documentos", "lwr", "proposta", "portal",
    ]);
  });

  it("marca etapas concluídas e aponta a etapa atual corretamente", () => {
    const timeline = buildProcessTimeline(base);
    expect(stageStatuses(base)).toEqual({
      interesse: "CONCLUIDO", abertura: "CONCLUIDO", familia: "CONCLUIDO", patrimonio: "EM_ANDAMENTO",
      documentos: "EM_ANDAMENTO", lwr: "CONCLUIDO", proposta: "EM_ANDAMENTO", portal: "EM_ANDAMENTO",
    });
    expect(timeline.currentStageId).toBe("patrimonio");
    expect(timeline.overallPercent).toBeGreaterThan(0);
    expect(timeline.overallPercent).toBeLessThan(100);
  });

  it("lead pendente deixa a etapa interesse em andamento", () => {
    const pendingInput: ProcessTimelineInput = {
      ...base,
      lead: { id: "lead-2", status: "PENDENTE", createdAt: "2025-12-20T10:00:00.000Z" },
      people: { total: 0, hasTitular: false }, patrimony: { properties: 0, companies: 0, assets: 0 },
      documents: { total: 0, resolved: 0 }, lwr: { versions: 0 }, proposal: null,
      access: { hasClientAccess: false, activePortalLinks: 0 },
    };
    const timeline = buildProcessTimeline(pendingInput);
    expect(stageStatuses(pendingInput)).toMatchObject({
      interesse: "EM_ANDAMENTO", familia: "PENDENTE", patrimonio: "PENDENTE",
      documentos: "PENDENTE", lwr: "PENDENTE", proposta: "PENDENTE", portal: "PENDENTE",
    });
    expect(timeline.currentStageId).toBe("interesse");
    expect(timeline.overallPercent).toBeLessThan(50);
  });

  it("sem lead público, interesse conta como abertura direta da equipe", () => {
    const directInput: ProcessTimelineInput = {
      ...base, lead: null, proposal: null, documents: { total: 5, resolved: 5 },
      access: { hasClientAccess: true, activePortalLinks: 0 },
    };
    const timeline = buildProcessTimeline(directInput);
    const byId = Object.fromEntries(timeline.stages.map(stage => [stage.id, stage]));
    expect(byId.interesse?.status).toBe("CONCLUIDO");
    expect(byId.interesse?.detail).toContain("criação direta");
    expect(byId.documentos?.status).toBe("CONCLUIDO");
    expect(byId.portal?.status).toBe("CONCLUIDO");
    expect(byId.proposta?.status).toBe("PENDENTE");
  });

  it("proposta aceita e lead recusado refletem status bloqueado/concluído", () => {
    expect(stageStatuses({
      ...base,
      proposal: { id: "prop-2", status: "ACEITA", createdAt: "2026-02-01T10:00:00.000Z", acceptedAt: "2026-02-10T10:00:00.000Z" },
      access: { hasClientAccess: true, activePortalLinks: 0 },
      documents: { total: 10, resolved: 10 }, patrimony: { properties: 0, companies: 0, assets: 0 },
    })).toMatchObject({ proposta: "CONCLUIDO", portal: "CONCLUIDO" });
    expect(stageStatuses({
      ...base,
      lead: { id: "lead-3", status: "RECUSADO", createdAt: "2025-12-20T10:00:00.000Z", reviewedAt: "2025-12-22T10:00:00.000Z" },
    }).interesse).toBe("BLOQUEADO");
  });
});
