/**
 * @description Validação zod da ficha de detalhes da holding (regras de negócio).
 * @see server/features/companies/company-details.ts
 */
import { describe, expect, it } from "vitest";
import { companyDetailsUpsertSchema } from "./company-details";

describe("companyDetailsUpsertSchema — enums e regras societárias", () => {
  it("rejeita texto acima do limite da coluna", () => {
    expect(companyDetailsUpsertSchema.safeParse({ companyId: "hold-1", fields: { uf: "SÃO PAULO" } }).success).toBe(false);
  });

  it("rejeita jurisdição fora do droplist", () => {
    expect(companyDetailsUpsertSchema.safeParse({ companyId: "hold-1", fields: { jurisdiction: "COSTA_RICA" } }).success).toBe(false);
  });

  it("rejeita valor não numérico em campo monetário", () => {
    expect(companyDetailsUpsertSchema.safeParse({ companyId: "hold-1", fields: { capitalSocial: "muitos" } }).success).toBe(false);
  });

  it("exige companyId", () => {
    expect(companyDetailsUpsertSchema.safeParse({ fields: {} }).success).toBe(false);
  });

  it("rejeita tipo societário fora do enum", () => {
    expect(companyDetailsUpsertSchema.safeParse({ companyId: "hold-1", fields: { societaryType: "EIRELI" } }).success).toBe(false);
  });

  it("rejeita regime tributário fora do enum", () => {
    expect(companyDetailsUpsertSchema.safeParse({ companyId: "hold-1", fields: { taxRegime: "MEI" } }).success).toBe(false);
  });

  it("rejeita S/A com Simples Nacional (LC 123/2006, art. 3º, §4º)", () => {
    const parsed = companyDetailsUpsertSchema.safeParse({
      companyId: "hold-1",
      fields: { societaryType: "SA", taxRegime: "SIMPLES_NACIONAL" },
    });
    expect(parsed.success).toBe(false);
    expect(parsed.error?.issues[0].message).toContain("Simples Nacional");
  });

  it("aceita S/A com Lucro Presumido e LTDA com Simples", () => {
    expect(companyDetailsUpsertSchema.safeParse({ companyId: "hold-1", fields: { societaryType: "SA", taxRegime: "LUCRO_PRESUMIDO" } }).success).toBe(true);
    expect(companyDetailsUpsertSchema.safeParse({ companyId: "hold-1", fields: { societaryType: "LTDA", taxRegime: "SIMPLES_NACIONAL" } }).success).toBe(true);
  });

  it("aceita administradores como membro da família (ID) ou terceiro (nome)", () => {
    const parsed = companyDetailsUpsertSchema.safeParse({
      companyId: "hold-1",
      fields: {
        administrator1PersonId: "person-123",
        administrator1: null,
        administrator2PersonId: null,
        administrator2: "Carlos Terceiro",
      },
    });
    expect(parsed.success).toBe(true);
    expect(parsed.data?.fields.administrator1PersonId).toBe("person-123");
    expect(parsed.data?.fields.administrator2).toBe("Carlos Terceiro");
  });
});
