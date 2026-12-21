import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/lib/trpc", () => {
  const emptyWealthInput = {
    people: [],
    properties: [],
    owners: [],
    companies: [],
    shares: [],
    assets: [],
  };
  const listQuery = vi.fn().mockReturnValue(Object.fromEntries([["data", []], ["isLoading", false]]));
  const wealthQuery = vi.fn().mockReturnValue(Object.fromEntries([["data", emptyWealthInput], ["isLoading", false]]));
  const queryByPath: Record<string, typeof listQuery> = {
    "calculations.getData.useQuery": wealthQuery,
  };
  const mutation = vi.fn().mockReturnValue({ mutate: vi.fn(), isPending: false });
  const trpcUtils = vi.fn().mockReturnValue({});
  const makeProxy = (path: string): object =>
    new Proxy({}, {
      get: (_target, prop) => {
        const nextPath = [path, String(prop)].filter(Boolean).join(".");
        const queryMap: Record<string, unknown> = {
          useQuery: queryByPath[nextPath] ?? listQuery,
          useMutation: mutation,
          useUtils: trpcUtils,
        };
        return queryMap[String(prop)] ?? makeProxy(nextPath);
      },
    });
  return { trpc: makeProxy(""), useUtils: trpcUtils };
});

import { PatrimonyTabContent } from "./PatrimonyTabContent";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("PatrimonyTabContent", () => {
  it("renderiza resumo patrimonial e painéis de imóveis e sociedades", () => {
    const markup = renderToStaticMarkup(
      createElement(PatrimonyTabContent, { familyId: "fam-1" })
    );
    expect(markup).toContain("Imóveis");
    expect(markup).toContain("Sociedades");
    expect(markup).toContain("Demais ativos");
    expect(markup).toContain("Total patrimonial");
  });

  it("não usa grid de 2 colunas que comprime tabelas (layout empilhado)", () => {
    const markup = renderToStaticMarkup(
      createElement(PatrimonyTabContent, { familyId: "fam-1" })
    );
    expect(markup).not.toContain("xl:grid-cols-2");
  });
});
