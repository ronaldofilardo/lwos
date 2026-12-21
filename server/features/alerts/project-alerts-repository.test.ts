/**
 * @description Cobre o resumo por projeto do repositório de alertas da Fase 9.
 * @see server/features/alerts/project-alerts-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);

import {
  certidoes as certidoesTable,
  companies as companiesTable,
  documents as documentsTable,
  people as peopleTable,
  properties as propertiesTable,
} from "../../../drizzle/schema";
import { getProjectAlertSummary } from "./project-alerts-repository";

type TableRows = {
  certidoes?: unknown[];
  properties?: unknown[];
  people?: unknown[];
  companies?: unknown[];
  documents?: unknown[];
};

function fakeDb(rows: TableRows) {
  const byTable = new Map<unknown, unknown[]>([
    [certidoesTable, rows.certidoes ?? []],
    [propertiesTable, rows.properties ?? []],
    [peopleTable, rows.people ?? []],
    [companiesTable, rows.companies ?? []],
    [documentsTable, rows.documents ?? []],
  ]);
  const select = vi.fn(() => ({
    from: vi.fn((table: unknown) => ({
      where: vi.fn(async () => byTable.get(table) ?? []),
    })),
  }));
  return { db: { select } };
}

describe("getProjectAlertSummary", () => {
  beforeEach(() => vi.clearAllMocks());

  it("resumo com certidão vermelha, gravame pendente e nomes resolvidos", async () => {
    const { db } = fakeDb({
      certidoes: [
        { scope: "PESSOA", subjectId: "p1", type: "CND_FEDERAL", status: "POSITIVA", validUntil: null },
        { scope: "SOCIEDADE", subjectId: "s1", type: "CNDT", status: "PENDENTE", validUntil: null },
      ],
      properties: [
        { id: "im1", description: "Casa de campo", encumbranceType: "PENDENTE" },
        { id: "im2", description: "Apartamento", encumbranceType: "NAO_HA" },
      ],
      people: [{ id: "p1", fullName: "Ana Silva" }],
      companies: [{ id: "s1", legalName: "Holding Costa" }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);

    const summary = await getProjectAlertSummary("fam-1");
    expect(summary.bySubject).toEqual({ "PESSOA:p1": "VERMELHO", "SOCIEDADE:s1": "AMARELO" });
    expect(summary.counts).toEqual({ vermelho: 1, amarelo: 1 });
    expect(summary.pendenteGravames).toEqual([{ propertyId: "im1", description: "Casa de campo" }]);
    expect(summary.canConclude).toBe(false);
    expect(summary.hardBlockers[0]).toContain("Casa de campo");
    expect(summary.redCertidoes).toEqual(["CND Federal de Ana Silva"]);
    expect(summary.blockers).toHaveLength(2);
  });

  it("resumo liberado quando não há gravame pendente nem certidão vermelha", async () => {
    const { db } = fakeDb({
      certidoes: [{ scope: "PESSOA", subjectId: "p1", type: "CND_FEDERAL", status: "NEGATIVA", validUntil: "2027-01-01" }],
      properties: [{ id: "im1", description: "Casa", encumbranceType: "NAO_HA" }],
      people: [{ id: "p1", fullName: "Ana Silva" }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);

    const summary = await getProjectAlertSummary("fam-1");
    expect(summary.bySubject).toEqual({});
    expect(summary.counts).toEqual({ vermelho: 0, amarelo: 0 });
    expect(summary.canConclude).toBe(true);
    expect(summary.blockers).toEqual([]);
  });
});
