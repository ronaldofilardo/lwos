/**
 * @description Motor tributário de imóveis: transferência, venda e IRPF mensal.
 * @see shared/domain/property-tax-engine.ts
 */
import { describe, expect, it } from "vitest";
import {
  computeIntegralizationCost,
  computeItbi,
  computeLaudemio,
  computeMonthlyIrpf,
  computeSaleIrDifference,
  computeSaleIrpjCsll,
  resolveSaleRecommendation,
} from "./property-tax-engine";

describe("property-tax-engine — desembolsos de transferência", () => {
  it("calcula ITBI, laudêmio e custo total de integralização", () => {
    expect(computeItbi(1_000_000, 3)).toBe(30_000);
    expect(computeItbi(1_000_000, null)).toBe(0);
    expect(computeItbi(null, 2)).toBe(0);
    expect(computeLaudemio(500_000, true, 5)).toBe(25_000);
    expect(computeLaudemio(500_000, false, 5)).toBe(0);
    expect(computeLaudemio(500_000, true, null)).toBe(0);
    expect(computeIntegralizationCost({
      marketValue: 500_000, itbiRate: 2, emolumentsValue: 12_000, hasLaudemio: true, laudemioRate: 5,
    })).toBe(47_000);
  });
});

describe("property-tax-engine — venda PF × PJ", () => {
  it("aplica 6,73%, calcula diferença e resolve recomendação", () => {
    expect(computeSaleIrpjCsll(1_000_000)).toBe(67_300);
    expect(computeSaleIrDifference(67_300, 50_000)).toBe(17_300);
    expect(computeSaleIrDifference(67_300, 80_000)).toBe(-12_700);
    expect(resolveSaleRecommendation({ marketValue: 1_000_000, irGcapValue: 50_000, difference: 17_300 })).toBe("VENDER_PF");
    expect(resolveSaleRecommendation({ marketValue: 1_000_000, irGcapValue: 80_000, difference: -12_700 })).toBe("VENDER_PJ");
    expect(resolveSaleRecommendation({ marketValue: 0, irGcapValue: 1, difference: 10 })).toBe("PENDENTE");
    expect(resolveSaleRecommendation({ marketValue: 10, irGcapValue: 0, difference: 10 })).toBe("PENDENTE");
    expect(resolveSaleRecommendation({ marketValue: 10, irGcapValue: 1, difference: 0 })).toBe("PENDENTE");
  });
});

describe("property-tax-engine — IRPF mensal (tabela progressiva)", () => {
  it("aplica isenção e as quatro faixas progressivas", () => {
    expect(computeMonthlyIrpf(2_428.8)).toBe(0);
    expect(computeMonthlyIrpf(2_000)).toBe(0);
    expect(computeMonthlyIrpf(null)).toBe(0);
    expect(computeMonthlyIrpf(2_500)).toBe(5.34);
    expect(computeMonthlyIrpf(3_000)).toBe(55.84);
    expect(computeMonthlyIrpf(4_000)).toBe(224.51);
    expect(computeMonthlyIrpf(5_000)).toBe(466.27);
  });
});
