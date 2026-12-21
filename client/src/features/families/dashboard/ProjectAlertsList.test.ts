import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const alertsMocks = vi.hoisted(() => ({
  alertsQuery: vi.fn(),
}));

vi.mock("@/lib/trpc", () => ({
  trpc: {
    alerts: {
      list: {
        useQuery: alertsMocks.alertsQuery,
      },
    },
  },
}));

import { ProjectAlertsList } from "./ProjectAlertsList";

const queryResult = (payload: unknown) => Object.assign({ isLoading: false }, Object.fromEntries([["data", payload]]));

describe("ProjectAlertsList", () => {
  it("renderiza lista acionável de alertas com ações recomendadas", () => {
    alertsMocks.alertsQuery.mockReturnValue(queryResult({
      vermelhos: [
        {
          id: "1",
          message: "Certidão Negativa de Débitos Federais vencida",
          action: "Renovar ou justificar em Documentos e Certidões",
        },
      ],
      amarelos: [
        {
          id: "2",
          message: "Certidão Estadual pendente de validação",
          action: "Avaliar holding imobiliária na aba Cálculos",
        },
        {
          id: "3",
          message: "Gatilho IBS/CBS atingido",
          action: "Avaliar holding imobiliária na aba Cálculos",
        },
      ],
    }));

    const markup = renderToStaticMarkup(
      createElement(ProjectAlertsList, { familyId: "fam-1" })
    );

    expect(markup).toContain("Alertas do Projeto");
    expect(markup).toContain("Certidão Negativa de Débitos Federais vencida");
    expect(markup).toContain("Renovar ou justificar em Documentos e Certidões");
    expect(markup).toContain("Certidão Estadual pendente de validação");
    expect(markup).toContain("Gatilho IBS/CBS atingido");
    expect(markup).toContain("Avaliar holding imobiliária na aba Cálculos");
  });

  it("exibe mensagem positiva quando não há alertas abertos", () => {
    alertsMocks.alertsQuery.mockReturnValue(queryResult({ vermelhos: [], amarelos: [] }));

    const markup = renderToStaticMarkup(
      createElement(ProjectAlertsList, { familyId: "fam-1" })
    );

    expect(markup).toContain("Nenhum alerta aberto — projeto em ordem");
  });
});
