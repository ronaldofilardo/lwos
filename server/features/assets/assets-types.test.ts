/**
 * @description Validação zod dos ativos: categoria obrigatória sem default,
 * valor declarado > 0, responsável e descrição mínima de 2 caracteres.
 * @see server/features/assets/assets-types.ts
 */
import { describe, expect, it } from "vitest";
import { createAssetSchema, updateAssetSchema } from "./assets-types";

const base = {
  familyId: "fam-1",
  category: "INVESTIMENTOS" as const,
  description: "Conta XP Investimentos",
  declaredValue: 150000,
  ownerPersonId: "p1",
};

describe("createAssetSchema", () => {
  it("aceita ativo completo", () => {
    const parsed = createAssetSchema.safeParse(base);
    expect(parsed.success).toBe(true);
  });

  it("exige categoria — sem default de \"Outros\"/\"Investimentos\"", () => {
    const withoutCategory = { ...base } as Record<string, unknown>;
    delete withoutCategory.category;
    const parsed = createAssetSchema.safeParse(withoutCategory);
    expect(parsed.success).toBe(false);
  });

  it("recusa valor declarado zero ou negativo", () => {
    expect(createAssetSchema.safeParse({ ...base, declaredValue: 0 }).success).toBe(false);
    expect(createAssetSchema.safeParse({ ...base, declaredValue: -10 }).success).toBe(false);
  });

  it("recusa valor acima do teto de numeric(15,2) (13 inteiros)", () => {
    expect(
      createAssetSchema.safeParse({ ...base, declaredValue: 9_999_999_999_999.99 }).success
    ).toBe(true);
    expect(
      createAssetSchema.safeParse({ ...base, declaredValue: 10_000_000_000_000 }).success
    ).toBe(false);
    expect(
      createAssetSchema.safeParse({ ...base, declaredValue: Number.POSITIVE_INFINITY }).success
    ).toBe(false);
  });

  it.each(["CONTA_CORRENTE_OFFSHORE", "INVESTIMENTOS_OFFSHORE"])(
    "aceita categoria offshore %s",
    category => {
      expect(createAssetSchema.safeParse({ ...base, category }).success).toBe(true);
    }
  );

  it("observações aceitam até 8000 caracteres", () => {
    expect(createAssetSchema.safeParse({ ...base, notes: "x".repeat(8000) }).success).toBe(true);
    expect(createAssetSchema.safeParse({ ...base, notes: "x".repeat(8001) }).success).toBe(false);
  });

  it("exige responsável (ownerPersonId)", () => {
    const withoutOwner = { ...base } as Record<string, unknown>;
    delete withoutOwner.ownerPersonId;
    expect(createAssetSchema.safeParse(withoutOwner).success).toBe(false);
  });

  it("exige descrição mínima de 2 caracteres", () => {
    expect(createAssetSchema.safeParse({ ...base, description: "A" }).success).toBe(false);
    expect(createAssetSchema.safeParse({ ...base, description: "AB" }).success).toBe(true);
  });

  it.each([
    "ATIVOS_AGRO", "CONTA_CORRENTE", "CREDITO", "DINHEIRO_ESPECIE",
    "INVESTIMENTOS", "OUTROS", "SEMOVENTES", "VEICULO_EMBARCACAO_AERONAVE",
  ] as const)("aceita a categoria %s da Fase 2", category => {
    expect(createAssetSchema.safeParse({ ...base, category }).success).toBe(true);
  });
});

describe("updateAssetSchema", () => {
  it("exige assetId e os mesmos campos do create", () => {
    const parsed = updateAssetSchema.safeParse({ ...base, assetId: "ativo-1" });
    expect(parsed.success).toBe(true);
    expect(updateAssetSchema.safeParse(base).success).toBe(false);
  });

  it("herda as regras de valor e responsável", () => {
    expect(
      updateAssetSchema.safeParse({ ...base, assetId: "a1", declaredValue: 0 }).success
    ).toBe(false);
    const withoutOwner = { ...base } as Record<string, unknown>;
    delete withoutOwner.ownerPersonId;
    expect(
      updateAssetSchema.safeParse({ ...withoutOwner, assetId: "a1" }).success
    ).toBe(false);
  });
});
