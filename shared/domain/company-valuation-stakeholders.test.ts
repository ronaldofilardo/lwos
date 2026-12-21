/**
 * @description Valores por quota/ação e participação de cada sócio.
 * @see shared/domain/company-valuation.ts
 */
import { describe, expect, it } from "vitest";
import { computeStakeholderValues, computeUnitValues } from "./company-valuation";

describe("computeUnitValues", () => {
  const totals = { capitalSocial: 10000, equity: 5_000_000, estimatedValue: 2700, shareQuantity: 10000 };

  it("divide capital, PL e valor estimado pela quantidade de quotas", () => {
    expect(computeUnitValues(totals)).toEqual({ contabil: 1, patrimonial: 500, mercado: 0.27 });
  });

  it("fica null sem quantidade (ou zero) e sem valor", () => {
    expect(computeUnitValues({ ...totals, shareQuantity: null }).contabil).toBeNull();
    expect(computeUnitValues({ ...totals, shareQuantity: 0 }).mercado).toBeNull();
    expect(computeUnitValues({ ...totals, equity: null }).patrimonial).toBeNull();
  });
});

describe("computeStakeholderValues", () => {
  const totals = { capitalSocial: 10000, equity: 5000, estimatedValue: 2700, shareQuantity: 10000 };

  it("aplica o percentual do sócio a cada valor", () => {
    expect(computeStakeholderValues("40.00", totals)).toEqual({ contabil: 4000, patrimonial: 2000, mercado: 1080 });
    expect(computeStakeholderValues(100, totals).contabil).toBe(10000);
  });

  it("devolve null onde falta valor ou percentual e independe de quotas", () => {
    expect(computeStakeholderValues(50, { ...totals, equity: null }).patrimonial).toBeNull();
    expect(computeStakeholderValues(null, totals)).toEqual({ contabil: null, patrimonial: null, mercado: null });
    expect(computeStakeholderValues(25, { ...totals, shareQuantity: null }).contabil).toBe(2500);
  });
});
