/**
 * @description Cobre o agregador da timeline da Visão Unificada.
 * @see server/features/families/family-timeline-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);

import {
  companies, documents, families, familyAccess, financialProposals,
  leads, lwrReports, otherAssets, people, portalLinks, properties,
} from "../../../drizzle/schema";
import { getFamilyTimelineRecord } from "./family-timeline-repository";

type Scenario = {
  family?: { id: string; createdAt: string } | null;
  lead?: { id: string; status: string; createdAt: string; updatedAt: string } | null;
  peopleTotal?: number; titularCount?: number; propertiesTotal?: number;
  companiesTotal?: number; assetsTotal?: number; documentStatuses?: string[];
  lwrVersions?: number;
  proposal?: { id: string; status: string; createdAt: string; acceptedAt: string | null } | null;
  clientAccessCount?: number; activePortalLinks?: number;
};

function timelineDb(scenario: Scenario) {
  let peopleQueries = 0;
  const opt = <T,>(val: T | null | undefined) => [val].filter(Boolean);
  const tableMap = new Map<unknown, () => unknown[]>([
    [families, () => opt(scenario.family)],
    [leads, () => opt(scenario.lead)],
    [people, () => {
      peopleQueries += 1;
      const counts = new Map([[1, scenario.peopleTotal ?? 0]]);
      return [{ total: counts.get(peopleQueries) ?? (scenario.titularCount ?? 0) }];
    }],
    [properties, () => [{ total: scenario.propertiesTotal ?? 0 }]],
    [companies, () => [{ total: scenario.companiesTotal ?? 0 }]],
    [otherAssets, () => [{ total: scenario.assetsTotal ?? 0 }]],
    [documents, () => (scenario.documentStatuses ?? []).map(status => ({ status }))],
    [lwrReports, () => [{ total: scenario.lwrVersions ?? 0 }]],
    [financialProposals, () => opt(scenario.proposal)],
    [familyAccess, () => [{ total: scenario.clientAccessCount ?? 0 }]],
    [portalLinks, () => [{ total: scenario.activePortalLinks ?? 0 }]],
  ]);
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => {
      const rows = (tableMap.get(table) ?? (() => []))();
      const limit = vi.fn(async () => rows);
      return {
        where: vi.fn(() => ({ limit, orderBy: vi.fn(() => ({ limit })), then: (resolve: (value: unknown) => unknown) => resolve(rows) })),
        limit, then: (resolve: (value: unknown) => unknown) => resolve(rows),
      };
    }),
  }));
  return { db: { select } };
}

const fullScenario: Scenario = {
  family: { id: "fam-1", createdAt: "2026-01-01T10:00:00.000Z" },
  lead: { id: "lead-1", status: "ACEITO", createdAt: "2025-12-01T10:00:00.000Z", updatedAt: "2025-12-05T10:00:00.000Z" },
  peopleTotal: 3, titularCount: 1, propertiesTotal: 2, companiesTotal: 1, assetsTotal: 4,
  documentStatuses: ["VALIDADO", "PENDENTE", "DISPENSADO", "PENDENTE"], lwrVersions: 2,
  proposal: { id: "prop-1", status: "ACEITA", createdAt: "2026-02-01T10:00:00.000Z", acceptedAt: "2026-02-10T10:00:00.000Z" },
  clientAccessCount: 1, activePortalLinks: 3,
};

describe("getFamilyTimelineRecord", () => {
  beforeEach(() => vi.clearAllMocks());

  it("agrega todas as entidades da família em uma única passagem", async () => {
    const { db } = timelineDb(fullScenario);
    databaseMocks.requireDatabase.mockResolvedValue(db);
    const timeline = await getFamilyTimelineRecord("fam-1");
    expect(timeline?.stages.map(stage => stage.id)).toEqual([
      "interesse", "abertura", "familia", "patrimonio", "documentos", "lwr", "proposta", "portal",
    ]);
    expect(db.select).toHaveBeenCalledTimes(12);
    expect(timeline?.overallPercent).toBeGreaterThan(0);
  });

  it("devolve null quando a família não existe", async () => {
    const { db } = timelineDb({ ...fullScenario, family: null });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(getFamilyTimelineRecord("fam-sumida")).resolves.toBeNull();
    expect(db.select).toHaveBeenCalledTimes(1);
  });

  it("trata ausência de lead e de proposta sem travar o cálculo", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(timelineDb({
      family: { id: "fam-2", createdAt: "2026-01-01T10:00:00.000Z" },
      lead: null, proposal: null, peopleTotal: 0, documentStatuses: ["PENDENTE"],
      clientAccessCount: 0, activePortalLinks: 0,
    }).db);
    const timeline = await getFamilyTimelineRecord("fam-2");
    const byId = Object.fromEntries(timeline!.stages.map(stage => [stage.id, stage]));
    expect(byId.familia?.status).toBe("PENDENTE");
    expect(byId.proposta?.status).toBe("PENDENTE");
    expect(byId.portal?.status).toBe("PENDENTE");
  });
});
