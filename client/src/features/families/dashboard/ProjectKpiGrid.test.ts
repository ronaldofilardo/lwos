import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const kpiMocks = vi.hoisted(() => ({
  peopleQuery: vi.fn(),
  propertiesQuery: vi.fn(),
  companiesQuery: vi.fn(),
  assetsQuery: vi.fn(),
  documentsQuery: vi.fn(),
  useProjectAlerts: vi.fn(),
}));

vi.mock("@/lib/trpc", () => ({
  trpc: {
    people: { list: { useQuery: kpiMocks.peopleQuery } },
    properties: { list: { useQuery: kpiMocks.propertiesQuery } },
    companies: { list: { useQuery: kpiMocks.companiesQuery } },
    assets: { list: { useQuery: kpiMocks.assetsQuery } },
    documents: { list: { useQuery: kpiMocks.documentsQuery } },
  },
}));

vi.mock("@/features/alerts/useProjectAlerts", () => ({
  useProjectAlerts: kpiMocks.useProjectAlerts,
}));

import { ProjectKpiGrid } from "./ProjectKpiGrid";

const queryResult = (payload: unknown) => Object.assign({ isLoading: false }, Object.fromEntries([["data", payload]]));

describe("ProjectKpiGrid", () => {
  it("renderiza os 4 KPIs executivos do projeto com dados agregados", () => {
    kpiMocks.peopleQuery.mockReturnValue(queryResult([{ id: "1" }, { id: "2" }, { id: "3" }]));
    kpiMocks.propertiesQuery.mockReturnValue(queryResult([{ id: "prop1", marketValue: "1000000" }]));
    kpiMocks.companiesQuery.mockReturnValue(queryResult([{ id: "comp1", propertyValue: 0, capitalSocial: 500000, equity: 500000 }]));
    kpiMocks.assetsQuery.mockReturnValue(queryResult([{ id: "asset1", declaredValue: "200000" }]));
    kpiMocks.documentsQuery.mockReturnValue(queryResult([
      { id: "d1", status: "VALIDADO" },
      { id: "d2", status: "PENDENTE" },
    ]));
    kpiMocks.useProjectAlerts.mockReturnValue({
      counts: { vermelho: 1, amarelo: 2 },
      loading: false,
    });

    const markup = renderToStaticMarkup(
      createElement(ProjectKpiGrid, { familyId: "fam-1" })
    );

    expect(markup).toContain("Membros da família");
    expect(markup).toContain(">3<");
    expect(markup).toContain("Patrimônio total");
    expect(markup).toContain("Documentos");
    expect(markup).toContain("1/2");
    expect(markup).toContain("Alertas abertos");
    expect(markup).toContain("1 verm., 2 amar.");
    expect(markup).toContain("1 vermelho(s), 2 amarelo(s)");
  });

  it("exibe estado sem alertas quando projeto está regular", () => {
    kpiMocks.peopleQuery.mockReturnValue(queryResult([]));
    kpiMocks.propertiesQuery.mockReturnValue(queryResult([]));
    kpiMocks.companiesQuery.mockReturnValue(queryResult([]));
    kpiMocks.assetsQuery.mockReturnValue(queryResult([]));
    kpiMocks.documentsQuery.mockReturnValue(queryResult([]));
    kpiMocks.useProjectAlerts.mockReturnValue({
      counts: { vermelho: 0, amarelo: 0 },
      loading: false,
    });

    const markup = renderToStaticMarkup(
      createElement(ProjectKpiGrid, { familyId: "fam-1" })
    );

    expect(markup).toContain("Sem alertas");
    expect(markup).toContain("Nenhuma certidão em risco");
  });
});

