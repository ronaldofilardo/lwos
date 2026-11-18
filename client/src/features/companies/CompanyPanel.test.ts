import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("@/components/ui/dialog", () => ({
  useDialogComposition: () => ({
    isComposing: () => false,
    setComposing: () => {},
    justEndedComposing: () => false,
    markCompositionEnd: () => {},
    requestCloseConfirm: () => {},
  }),
  Dialog: ({ children, open }: { children?: React.ReactNode; open?: boolean }) =>
    open ? createElement("div", { "data-testid": "dialog" }, children) : null,
  DialogContent: ({ children }: { children?: React.ReactNode }) =>
    createElement("div", { "data-testid": "dialog-content" }, children),
  DialogHeader: ({ children }: { children?: React.ReactNode }) =>
    createElement("div", null, children),
  DialogTitle: ({ children }: { children?: React.ReactNode }) =>
    createElement("h2", null, children),
  DialogDescription: ({ children }: { children?: React.ReactNode }) =>
    createElement("p", null, children),
  DialogFooter: ({ children }: { children?: React.ReactNode }) =>
    createElement("div", null, children),
}));

vi.mock("@/lib/trpc", () => {
  const query = vi.fn().mockReturnValue({ data: [], isLoading: false });
  const mutation = vi.fn().mockReturnValue({ mutate: vi.fn(), isPending: false });
  const utils = vi.fn().mockReturnValue({
    companies: {
      list: { invalidate: vi.fn() },
      lookupCnpj: { fetch: vi.fn() },
    },
    certidoes: { list: { invalidate: vi.fn() } },
    documents: { list: { invalidate: vi.fn() } },
    families: { getManagedWealth: { invalidate: vi.fn() } },
  });
  const deepMock = new Proxy({}, {
    get: (target, prop) => {
      if (prop === "useQuery") return query;
      if (prop === "useMutation") return mutation;
      if (prop === "useUtils") return utils;
      return deepMock;
    },
  });
  return { trpc: deepMock };
});

vi.mock("@/features/alerts/useProjectAlerts", () => ({
  useProjectAlerts: () => ({ counts: {}, bySubject: {}, loading: false }),
}));

import { CompanyPanel } from "./CompanyPanel";
import { CreateCompanyDialog } from "./common/CreateCompanyDialog";

beforeEach(() => {
  vi.clearAllMocks();
});

describe("CompanyPanel", () => {
  it("renderiza o botão 'Nova sociedade' no cabeçalho da seção", () => {
    const markup = renderToStaticMarkup(
      createElement(CompanyPanel, { familyId: "fam-1" })
    );

    expect(markup).toContain("Sociedades (Holdings / Offshore)");
    expect(markup).toContain("Nova sociedade");
  });

  it("renderiza modal CreateCompanyDialog quando open=true", () => {
    const markup = renderToStaticMarkup(
      createElement(CreateCompanyDialog, {
        open: true,
        familyId: "fam-1",
        onClose: vi.fn(),
        onSuccess: vi.fn(),
      })
    );

    expect(markup).toContain("Nova sociedade");
    expect(markup).toContain("Cadastre uma holding ou offshore para a família.");
    expect(markup).toContain("Sociedade offshore (internacional)");
    expect(markup).toContain("CNPJ");
    expect(markup).toContain("Denominação Social / Razão Social");
    expect(markup).toContain("Criar sociedade");
  });
});
