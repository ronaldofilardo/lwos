/**
 * @description Valida regras básicas do personInputSchema (CPF, telefone, data, endereço).
 * @see server/features/people/person-types.ts
 */
import { describe, expect, it } from "vitest";
import { personInputSchema } from "./person-types";

const base = {
  familyId: "familia-1", fullName: "Maria Silva", email: "maria@example.com",
  taxId: "52998224725", birthDate: "1990-01-01", phone: "11999998888", city: "São Paulo", uf: "SP" as const,
};

describe("personInputSchema — básicos", () => {
  it("aceita titular casado e normaliza CPF com máscara", () => {
    const parsed = personInputSchema.parse({ ...base, vinculo: "TITULAR", civilStatus: "CASADO", maritalRegime: "CPB", spouseName: "João Silva" });
    expect(parsed).toMatchObject({ taxId: "52998224725", phone: "11999998888", vinculo: "TITULAR" });
    expect(personInputSchema.parse({ ...base, taxId: "529.982.247-25", vinculo: "FILHO", civilStatus: "SOLTEIRO" }).taxId).toBe("52998224725");
  });

  it("recusa CPF, telefone e data de nascimento inválidos", () => {
    expect(() => personInputSchema.parse({ ...base, taxId: "11122233344", vinculo: "FILHO", civilStatus: "SOLTEIRO" })).toThrow(/CPF/);
    expect(() => personInputSchema.parse({ ...base, phone: "123", vinculo: "FILHO", civilStatus: "SOLTEIRO" })).toThrow(/Telefone/);
    expect(() => personInputSchema.parse({ ...base, birthDate: "2999-01-01", vinculo: "FILHO", civilStatus: "SOLTEIRO" })).toThrow(/nascimento/);
    expect(() => personInputSchema.parse({ ...base, birthDate: "1990-02-30", vinculo: "FILHO", civilStatus: "SOLTEIRO" })).toThrow(/nascimento/);
  });

  it("exige e-mail/telefone para titular e endereço quando não herda", () => {
    expect(() => personInputSchema.parse({ ...base, email: "", phone: "", vinculo: "TITULAR", civilStatus: "SOLTEIRO" })).toThrow();
    expect(() => personInputSchema.parse({ ...base, city: "", uf: undefined, vinculo: "FILHO", civilStatus: "SOLTEIRO" })).toThrow(/cidade e a UF/);
    expect(personInputSchema.parse({ ...base, city: "", uf: undefined, addressSameAsPrimary: true, vinculo: "FILHO", civilStatus: "SOLTEIRO" }).addressSameAsPrimary).toBe(true);
  });

  it("aceita filho solteiro sem regime nem cônjuge", () => {
    const parsed = personInputSchema.parse({ ...base, vinculo: "FILHO", civilStatus: "SOLTEIRO" });
    expect(parsed.maritalRegime).toBeUndefined();
    expect(parsed.spouseName).toBeUndefined();
  });
});
