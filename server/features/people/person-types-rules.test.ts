/**
 * @description Valida regras condicionais do personInputSchema (menor, vínculo, casamento, dependente).
 * @see server/features/people/person-types.ts
 */
import { describe, expect, it } from "vitest";
import { personInputSchema } from "./person-types";

const base = {
  familyId: "familia-1", fullName: "Maria Silva", email: "maria@example.com",
  taxId: "52998224725", birthDate: "1990-01-01", phone: "11999998888", city: "São Paulo", uf: "SP" as const,
};

describe("personInputSchema — regras condicionais", () => {
  it("força solteiro para menor de 18 anos e recusa casado", () => {
    const minorBirth = `${new Date().getFullYear() - 10}-06-15`;
    expect(() => personInputSchema.parse({ ...base, birthDate: minorBirth, vinculo: "FILHO", civilStatus: "CASADO", maritalRegime: "CPB", spouseName: "Alguém" })).toThrow(/solteiros/);
    expect(personInputSchema.parse({ ...base, birthDate: minorBirth, vinculo: "FILHO", civilStatus: "SOLTEIRO" }).civilStatus).toBe("SOLTEIRO");
  });

  it("exige pai/mãe para neto e bisneto e aceita neto válido", () => {
    expect(() => personInputSchema.parse({ ...base, vinculo: "NETO", civilStatus: "SOLTEIRO" })).toThrow(/filho\(a\) como pai\/mãe/);
    expect(() => personInputSchema.parse({ ...base, vinculo: "BISNETO", civilStatus: "SOLTEIRO" })).toThrow(/neto\(a\) como pai\/mãe/);
    expect(personInputSchema.parse({ ...base, vinculo: "NETO", parentPersonId: "pessoa-filho", civilStatus: "UNIAO_ESTAVEL", maritalRegime: "STB", spouseName: "Ana Souza" }).parentPersonId).toBe("pessoa-filho");
  });

  it("regras de casamento, cônjuge e estado civil obrigatório", () => {
    expect(() => personInputSchema.parse({ ...base, vinculo: "FILHO", civilStatus: "CASADO" })).toThrow();
    const spouse = personInputSchema.parse({ ...base, taxId: "11144477735", vinculo: "CONJUGE" });
    expect(spouse.civilStatus).toBeUndefined();
    expect(spouse.maritalRegime).toBeUndefined();
    expect(() => personInputSchema.parse({ ...base, vinculo: "FILHO" })).toThrow(/estado civil/);
  });

  it("impede titular como dependente e aceita filho dependente", () => {
    expect(() => personInputSchema.parse({ ...base, vinculo: "TITULAR", civilStatus: "CASADO", maritalRegime: "CPB", spouseName: "João Silva", isDependent: true })).toThrow(/titular não pode ser marcado como dependente/);
    expect(personInputSchema.parse({ ...base, vinculo: "FILHO", civilStatus: "SOLTEIRO", isDependent: true }).isDependent).toBe(true);
  });
});
