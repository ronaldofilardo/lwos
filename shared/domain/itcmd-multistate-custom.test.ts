import { describe, expect, it } from "vitest";
import {
  computeMultiStateSuccessionTax,
  computePropertyIndividualItcmd,
} from "./itcmd-multistate";
import type { ItcmdBracketRule } from "./itcmd-types";

const customSpBrackets: ItcmdBracketRule[] = [
  {
    id: "sp-custom-1",
    uf: "SP",
    bracketOrder: 1,
    limitValue: 1_000_000_000,
    rate: 0.08,
    accumulatedTax: 0,
    deductionValue: 0,
  },
];

describe("itcmd-multistate com faixas customizadas (V-005)", () => {
  it("aplica faixa persistida de SP no cálculo individual do imóvel", () => {
    const result = computePropertyIndividualItcmd(
      { marketValue: 1_000_000, uf: "SP" },
      "SP",
      customSpBrackets
    );
    expect(result.tax).toBe(80_000);
    expect(result.rate).toBe(8);
  });

  it("aplica bracketsByUf no cálculo multiestadual e na base móvel", () => {
    const result = computeMultiStateSuccessionTax(
      [{ id: "im-1", description: "Apto SP", marketValue: 1_000_000, uf: "SP" }],
      500_000,
      "SP",
      { SP: customSpBrackets }
    );
    expect(result.totalPatrimony).toBe(1_500_000);
    expect(result.totalTax).toBe(120_000);
    expect(result.effectiveRate).toBe(8);
  });
});
