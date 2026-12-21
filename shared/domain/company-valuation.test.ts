/**
 * @description Valoração da sociedade: valor estimado derivado do balanço e imóveis.
 * @see shared/domain/company-valuation.ts
 */
import { describe, expect, it } from "vitest";
import { companyTotalsFromRow, computeEstimatedValue, computeMarketValue } from "./company-valuation";

const balance = {
  cashAndEquivalents: 1000, inventory: 200, accountsReceivable: 300, investments: 400,
  fixedAssets: 500, retainedEarnings: 600, laborLiabilities: 100, taxLiabilities: 50, financing: 150,
};

describe("computeEstimatedValue", () => {
  it("soma ativos e lucros acumulados e subtrai obrigações e financiamentos", () => {
    expect(computeEstimatedValue(balance)).toBe(2700);
    expect(computeEstimatedValue({ ...balance, equity: 9_999_999 } as never)).toBe(2700);
  });

  it("aceita texto do banco, vazio como zero e arredonda centavos", () => {
    expect(computeEstimatedValue({ cashAndEquivalents: "1000.50", financing: "0.25", inventory: null })).toBe(1000.25);
    expect(computeEstimatedValue({})).toBeNull();
    expect(computeEstimatedValue({ cashAndEquivalents: null, financing: "" })).toBeNull();
    expect(computeEstimatedValue({ cashAndEquivalents: 100, financing: 250 })).toBe(-150);
    expect(computeEstimatedValue({ cashAndEquivalents: 0.1, inventory: 0.2 })).toBe(0.3);
  });
});

describe("computeMarketValue", () => {
  it("combina balanço apurado e imóveis da sociedade", () => {
    expect(computeMarketValue(2700, 100_000)).toBe(102_700);
    expect(computeMarketValue(null, "250000.50")).toBe(250_000.5);
    expect(computeMarketValue(2700, null)).toBe(2700);
    expect(computeMarketValue(2700, 0)).toBe(2700);
    expect(computeMarketValue(null, null)).toBeNull();
    expect(computeMarketValue(null, 0)).toBeNull();
  });
});

describe("companyTotalsFromRow", () => {
  it("converte linha do banco e inclui imóveis no valor de mercado", () => {
    expect(companyTotalsFromRow({ capitalSocial: "10000.00", equity: "5000.00", shareQuantity: "10000.00", cashAndEquivalents: "2000.00" }))
      .toEqual({ capitalSocial: 10000, equity: 5000, estimatedValue: 2000, shareQuantity: 10000 });
    expect(companyTotalsFromRow({ cashAndEquivalents: "2000.00" }, 500_000))
      .toEqual({ capitalSocial: null, equity: null, estimatedValue: 502_000, shareQuantity: null });
    expect(companyTotalsFromRow(null))
      .toEqual({ capitalSocial: null, equity: null, estimatedValue: null, shareQuantity: null });
  });
});
