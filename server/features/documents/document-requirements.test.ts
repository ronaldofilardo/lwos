/**
 * @description Matriz pura de requisitos documentais (Fase 8): imóveis, sociedades e ativos.
 * @see server/features/documents/document-requirements.ts
 */
import { describe, expect, it } from "vitest";
import { computeAssetCategories, computeCompanyCategories, computePropertyCategories } from "./document-requirements";

describe("computePropertyCategories", () => {
  it("urbano com matrícula: IPTU + matrícula atualizada", () => {
    expect(computePropertyCategories({ kind: "URBANO", hasRegistration: true })).toEqual(["IPTU", "Matrícula atualizada"]);
  });
  it("rural: ITR, matrícula, CAR e CCIR", () => {
    expect(computePropertyCategories({ kind: "RURAL", hasRegistration: true })).toEqual(["ITR", "Matrícula atualizada", "CAR", "CCIR"]);
  });
  it("sem matrícula: escritura/contrato", () => {
    expect(computePropertyCategories({ kind: "URBANO", hasRegistration: false })).toEqual(["IPTU", "Escritura ou contrato de compra e venda"]);
  });
  it("kind não informado mantém a lista histórica", () => {
    expect(computePropertyCategories({ hasRegistration: true })).toEqual(["Matrícula atualizada", "IPTU ou ITR"]);
    expect(computePropertyCategories({ hasRegistration: false })).toEqual(["Escritura ou contrato de compra e venda", "IPTU ou ITR"]);
  });
});

describe("computeCompanyCategories", () => {
  it("LTDA/SCP sem detalhe: lista nacional padrão", () => {
    expect(computeCompanyCategories({ societaryType: null })).toEqual([
      "Comprovante de Inscrição no CNPJ", "Contrato Social Consolidado", "Balanço Fechado",
      "Balancete Atualizado", "Acordo de Sócios", "Livro Razão do Imobilizado",
    ]);
  });
  it("S/A soma livros de ações", () => {
    const categories = computeCompanyCategories({ societaryType: "SA" });
    expect(categories).toContain("Livro de Registro de Ações Nominativas");
    expect(categories).toContain("Livro de Transferência de Ações");
    expect(categories).toHaveLength(8);
  });
  it("offshore: só documentos societários estrangeiros", () => {
    const categories = computeCompanyCategories({ isOffshore: true });
    expect(categories).toContain("Certificate of Incorporation");
    expect(categories).toContain("Register of Members");
    expect(categories).toContain("Balance Sheet");
    expect(categories).not.toContain("Cláusulas sucessórias");
    expect(categories).not.toContain("Contrato Social Consolidado");
  });
});

describe("computeAssetCategories", () => {
  it("ativos não exigem documentos do cliente", () => {
    expect(computeAssetCategories()).toEqual([]);
  });
});
