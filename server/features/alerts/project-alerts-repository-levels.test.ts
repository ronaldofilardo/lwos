/**
 * @description Cobre conclusão, níveis por família e certidões resolvidas do
 * repositório de alertas da Fase 9.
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
import {
  getConclusionBlockers,
  getProjectAlertSummary,
  listProjectAlertLevels,
} from "./project-alerts-repository";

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

describe("getConclusionBlockers", () => {
  beforeEach(() => vi.clearAllMocks());

  it("a justificativa cobre a certidão vermelha, mas não o gravame pendente", async () => {
    const { db } = fakeDb({
      certidoes: [{ scope: "PESSOA", subjectId: "p1", type: "CND_MUNICIPAL", status: "SOMENTE_FISICA", validUntil: null }],
      properties: [{ id: "im1", description: "Terreno", encumbranceType: "PENDENTE" }],
      people: [{ id: "p1", fullName: "Ana Silva" }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);

    const semJustificativa = await getConclusionBlockers("fam-1");
    expect(semJustificativa).toHaveLength(2);
    const comJustificativa = await getConclusionBlockers("fam-1", "avaliado");
    expect(comJustificativa).toHaveLength(1);
    expect(comJustificativa[0]).toContain("gravame Pendente");
  });
});

describe("listProjectAlertLevels", () => {
  beforeEach(() => vi.clearAllMocks());

  it("reduz ao nível máximo de cada família e respeita lista vazia", async () => {
    const { db } = fakeDb({
      certidoes: [
        { familyId: "fam-red", scope: "PESSOA", subjectId: "p1", status: "POSITIVA", validUntil: null },
        { familyId: "fam-red", scope: "PESSOA", subjectId: "p2", status: "NEGATIVA", validUntil: null },
        { familyId: "fam-yellow", scope: "SOCIEDADE", subjectId: "s1", status: "PENDENTE", validUntil: null },
      ],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);

    await expect(listProjectAlertLevels([])).resolves.toEqual({});
    const levels = await listProjectAlertLevels(["fam-red", "fam-yellow", "fam-none"]);
    expect(levels).toEqual({ "fam-red": "VERMELHO", "fam-yellow": "AMARELO", "fam-none": "NENHUM" });
  });
});

describe("certidões dispensadas ou \"Não possui\" não geram alerta", () => {
  beforeEach(() => vi.clearAllMocks());
  const certidao = (documentId: string, status: string, subjectId = "p1") => ({
    documentId, familyId: "fam-1", scope: "PESSOA", subjectId, type: "CNDT", status, validUntil: null,
  });

  it("resumo ignora certidão cujo documento foi dispensado ou marcado Não possui", async () => {
    const { db } = fakeDb({
      certidoes: [certidao("doc-disp", "PENDENTE", "p1"), certidao("doc-np", "POSITIVA", "p2"), certidao("doc-pend", "PENDENTE", "p3")],
      documents: [{ id: "doc-disp", status: "DISPENSADO" }, { id: "doc-np", status: "NAO_POSSUI" }, { id: "doc-pend", status: "PENDENTE" }],
      people: [{ id: "p1", fullName: "Ana" }, { id: "p2", fullName: "Bia" }, { id: "p3", fullName: "Caio" }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);

    const summary = await getProjectAlertSummary("fam-1");
    expect(summary.bySubject).toEqual({ "PESSOA:p3": "AMARELO" });
    expect(summary.counts).toEqual({ vermelho: 0, amarelo: 1 });
    expect(summary.redCertidoes).toEqual([]);
  });

  it("nível da lista de projetos também ignora certidões resolvidas", async () => {
    const { db } = fakeDb({
      certidoes: [certidao("doc-np", "POSITIVA")],
      documents: [{ id: "doc-np", status: "NAO_POSSUI" }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(listProjectAlertLevels(["fam-1"])).resolves.toEqual({ "fam-1": "NENHUM" });
  });
});
