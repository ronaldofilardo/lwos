/**
 * @description Helpers de formatação e rótulo de administrador da holding.
 * @see client/src/features/companies/holdingDetails.ts
 */
import { describe, expect, it } from "vitest";
import {
  administratorLabel,
  formatAmount,
  holdingFormFromDetails,
  holdingFormToFields,
} from "./holdingDetails";

describe("formatAmount", () => {
  it("usa R$ pt-BR e $ en-US", () => {
    expect(formatAmount(1234.5, false)).toBe("R$ 1.234,50");
    expect(formatAmount(1234.5, true)).toBe("$ 1,234.50");
    expect(formatAmount(null, false)).toBe("—");
  });
});

describe("administratorLabel", () => {
  it("nacional usa Administrador/Diretor e offshore usa Directors", () => {
    expect(administratorLabel(false)).toBe("Administrador/Diretor");
    expect(administratorLabel(true)).toBe("Directors");
    expect(administratorLabel(false, 1)).toBe("1º Administrador/Diretor");
    expect(administratorLabel(true, 2)).toBe("2º Director");
  });

  it("mapeia administrator person IDs e nomes de terceiros", () => {
    const form = holdingFormFromDetails({
      administrator1PersonId: "person-1",
      administrator1: null,
      administrator2PersonId: null,
      administrator2: "Maria Terceira",
    });
    expect(form.administrator1PersonId).toBe("person-1");
    expect(form.administrator2).toBe("Maria Terceira");

    const fields = holdingFormToFields(form);
    expect(fields.administrator1PersonId).toBe("person-1");
    expect(fields.administrator1).toBeNull();
    expect(fields.administrator2PersonId).toBeNull();
    expect(fields.administrator2).toBe("Maria Terceira");
  });
});
