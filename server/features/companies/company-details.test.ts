/**
 * @description Validação zod da ficha de detalhes da holding: campos opcionais,
 * limites numéricos e normalização de texto vazio.
 * @see server/features/companies/company-details.ts
 */
import { describe, expect, it } from "vitest";
import { companyDetailsUpsertSchema } from "./company-details";

const validPayload = {
  companyId: "hold-1",
  fields: {
    nire: "123", uf: "SP", sede: "São Paulo", societaryType: "LTDA", taxRegime: "LUCRO_PRESUMIDO",
    capitalSocial: 100000, shareQuantity: 1000, estimatedMarketValue: 250000,
    jurisdiction: null, companyNumber: null, notes: null,
  },
};

describe("companyDetailsUpsertSchema", () => {
  it("aceita a ficha completa com números e nulls", () => {
    const parsed = companyDetailsUpsertSchema.safeParse(validPayload);
    expect(parsed.success).toBe(true);
    expect(parsed.data?.fields.capitalSocial).toBe(100000);
  });

  it("recusa valores negativos e acima do teto de numeric(15,2)", () => {
    const withField = (fields: Record<string, unknown>) =>
      companyDetailsUpsertSchema.safeParse({ companyId: "hold-1", fields });
    expect(withField({ capitalSocial: -1 }).success).toBe(false);
    expect(withField({ equity: 10_000_000_000_000 }).success).toBe(false);
    expect(withField({ capitalSocial: 9_999_999_999_999.99 }).success).toBe(true);
    expect(withField({ capitalSocial: 0 }).success).toBe(true);
  });

  it("quantidade de quotas/ações: inteiro maior que zero", () => {
    const withShares = (shareQuantity: unknown) =>
      companyDetailsUpsertSchema.safeParse({ companyId: "hold-1", fields: { shareQuantity } });
    expect(withShares(1000).success).toBe(true);
    expect(withShares(null).success).toBe(true);
    expect(withShares(0).success).toBe(false);
    expect(withShares(-5).success).toBe(false);
    expect(withShares(10.5).success).toBe(false);
  });

  it("aceita campos omitidos (upsert parcial)", () => {
    expect(companyDetailsUpsertSchema.safeParse({ companyId: "hold-1", fields: {} }).success).toBe(true);
  });

  it("transforma texto vazio em null e remove espaços", () => {
    const parsed = companyDetailsUpsertSchema.safeParse({
      companyId: "hold-1",
      fields: { sede: "  São Paulo  ", nire: "" },
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.fields.sede).toBe("São Paulo");
    expect(parsed.data?.fields.nire).toBeNull();
  });
});
