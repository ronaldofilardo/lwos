/**
 * @description Valida as regras da Fase 5 do propertyInputSchema.
 * @see server/features/properties/property-types.ts
 */
import { describe, expect, it } from "vitest";
import { propertyInputSchema } from "./property-types";

const base = {
  familyId: "fam-1", description: "Casa de praia", propertyCity: "Paraty",
  hasRegistration: true, hasLaudemio: false, utility: "PENDENTE" as const, encumbranceType: "PENDENTE" as const,
};

describe("propertyInputSchema", () => {
  it("aceita imóvel urbano com inscrição, cartório e valores", () => {
    const parsed = propertyInputSchema.parse({
      ...base, kind: "URBANO", inscricaoImobiliaria: "12345", uf: "RJ",
      registryOfficeNumber: 12, registryUf: "RJ", registryCity: "Paraty",
      declaredValue: 500000, marketValue: 750000, venalValue: 700000, itbiRate: 3, utility: "RESIDENCIAL",
    });
    expect(parsed).toMatchObject({ itbiRate: 3, registryOfficeNumber: 12 });
  });

  it("recusa rural sem CCIR/NIRF e sem matrícula sem documento alternativo", () => {
    expect(() => propertyInputSchema.parse({ ...base, kind: "RURAL" })).toThrow(/CCIR e NIRF/);
    expect(() => propertyInputSchema.parse({ ...base, kind: "RURAL", ccir: "123" })).toThrow(/CCIR e NIRF/);
    expect(propertyInputSchema.parse({ ...base, kind: "RURAL", ccir: "123", nirf: "456" }).ccir).toBe("123");
    expect(() => propertyInputSchema.parse({ ...base, hasRegistration: false })).toThrow(/documento alternativo/);
  });

  it("valida limites de cartório (1–55), ITBI (0–100), negativos e UF", () => {
    expect(() => propertyInputSchema.parse({ ...base, registryOfficeNumber: 0 })).toThrow();
    expect(() => propertyInputSchema.parse({ ...base, registryOfficeNumber: 56 })).toThrow();
    expect(() => propertyInputSchema.parse({ ...base, itbiRate: 101 })).toThrow();
    expect(() => propertyInputSchema.parse({ ...base, itbiRate: -1 })).toThrow();
    expect(() => propertyInputSchema.parse({ ...base, declaredValue: -1 })).toThrow();
    expect(() => propertyInputSchema.parse({ ...base, uf: "XX" })).toThrow();
    expect(propertyInputSchema.parse({ ...base, uf: "SP" }).uf).toBe("SP");
    expect(propertyInputSchema.parse(base).encumbranceType).toBe("PENDENTE");
  });

  it("exige alíquota de laudêmio e valor de locação condicionalmente", () => {
    expect(() => propertyInputSchema.parse({ ...base, hasLaudemio: true })).toThrow(/alíquota/);
    expect(propertyInputSchema.parse({ ...base, hasLaudemio: true, laudemioRate: 2.5 }).laudemioRate).toBe(2.5);
    expect(propertyInputSchema.parse({ ...base, hasLaudemio: false }).laudemioRate).toBeUndefined();
    expect(() => propertyInputSchema.parse({ ...base, utility: "LOCACAO_ARRENDAMENTO" })).toThrow(/locação/);
    expect(propertyInputSchema.parse({ ...base, utility: "LOCACAO_ARRENDAMENTO", rentValue: 4500 }).rentValue).toBe(4500);
    expect(propertyInputSchema.parse({ ...base, utility: "LAZER", rentValue: 4500 }).utility).toBe("LAZER");
  });
});
