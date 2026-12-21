/**
 * @description Motor tributário de imóveis: gatilho IBS/CBS e as 14 métricas.
 * @see shared/domain/property-tax-engine.ts
 */
import { describe, expect, it } from "vitest";
import { computePropertyTaxMetrics, computeRentalPortfolio, isIbsCbsTriggered } from "./property-tax-engine";

describe("property-tax-engine — gatilho do IBS/CBS na locação PF", () => {
  const rented = (rentValue: number, index: number) => ({
    utility: "LOCACAO_ARRENDAMENTO" as const, rentValue, id: `imovel-${index}`,
  });

  it("não dispara com 3 imóveis e receita abaixo do limite", () => {
    const portfolio = computeRentalPortfolio([rented(6_000, 1), rented(6_000, 2), rented(6_000, 3)]);
    expect(portfolio.rentedCount).toBe(3);
    expect(portfolio.annualRevenue).toBe(216_000);
    expect(isIbsCbsTriggered(portfolio)).toBe(false);
  });

  it("dispara com >3 imóveis acima de R$ 240k ou 1 imóvel acima de R$ 288k", () => {
    const four = computeRentalPortfolio([rented(6_000, 1), rented(6_000, 2), rented(6_000, 3), rented(6_000, 4)]);
    expect(four.annualRevenue).toBe(288_000);
    expect(isIbsCbsTriggered(four)).toBe(true);
    expect(isIbsCbsTriggered(computeRentalPortfolio([rented(25_000, 1)]))).toBe(true);
  });

  it("ignora imóveis que não são de locação", () => {
    const portfolio = computeRentalPortfolio([{ utility: "RESIDENCIAL", rentValue: 100_000 }, { utility: "PENDENTE", rentValue: null }]);
    expect(portfolio.rentedCount).toBe(0);
    expect(isIbsCbsTriggered(portfolio)).toBe(false);
  });
});

describe("property-tax-engine — as 14 métricas de um imóvel", () => {
  const property = {
    marketValue: 1_000_000, irGcapValue: 50_000, emolumentsValue: 10_000, itbiRate: 2,
    hasLaudemio: false, laudemioRate: 0, utility: "LOCACAO_ARRENDAMENTO", rentValue: 10_000,
  };

  it("calcula comparativo completo com gatilho ligado e desligado", () => {
    const on = computePropertyTaxMetrics(property, { ibsCbsTriggered: true });
    expect(on).toMatchObject({
      itbi: 20_000, laudemio: 0, integralizationCost: 30_000, saleIrpjCsll: 67_300,
      saleIrDifference: 17_300, adjustedSaleDifference: 47_300, recommendation: "VENDER_PF",
      monthlyIrpf: 1_841.27, monthlyIbsCbs: 840, annualRentalPf: 32_175.24,
      annualRentalPjIrpjCsll: 13_596, annualRentalPjIbsCbs: 10_080, annualRentalPj: 23_676,
      annualRentalSaving: 8_499.24, paybackYears: 3.53,
    });
    const off = computePropertyTaxMetrics(property, { ibsCbsTriggered: false });
    expect(off.monthlyIbsCbs).toBe(0);
    expect(off.annualRentalPf).toBe(22_095.24);
  });

  it("zera métricas de locação fora de locação ou sem economia", () => {
    const nonRental = computePropertyTaxMetrics({ ...property, utility: "RESIDENCIAL" }, { ibsCbsTriggered: true });
    expect(nonRental).toMatchObject({ monthlyIrpf: 0, annualRentalPj: 0, paybackYears: 0, integralizationCost: 30_000 });
    const negative = computePropertyTaxMetrics(
      { marketValue: 100_000, irGcapValue: 10_000, emolumentsValue: 1_000, itbiRate: 2, utility: "LOCACAO_ARRENDAMENTO", rentValue: 1_000 },
      { ibsCbsTriggered: false }
    );
    expect(negative.annualRentalSaving).toBeLessThanOrEqual(0);
    expect(negative.paybackYears).toBe(0);
  });
});
