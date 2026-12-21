import { describe, expect, it } from "vitest";
import { parseDateBRToIso } from "@shared/validation";
import { buildPropertyPayload, validatePropertyValues } from "./propertyFormRules";
import { toPropertyFormValues } from "./propertyFormValues";

describe("propertyForm round-trip (V-004 / V-014)", () => {
  it("converte data ISO para dd/mm/aaaa na edição e devolve ISO no payload", () => {
    const formValues = toPropertyFormValues({
      id: "prop-1",
      description: "Apartamento Jardins",
      propertyCity: "São Paulo",
      uf: "SP",
      kind: "URBANO",
      hasRegistration: true,
      registrationNumber: "12345",
      acquisitionDate: "2020-05-14",
      irpfBalanceValue: "1250000.50",
      marketValue: "2000000.00",
      utility: "PROPRIO_USO",
      encumbranceType: "NENHUM",
    });

    expect(formValues.acquisitionDate).toBe("14/05/2020");
    expect(formValues.declaredValue).toBe("1.250.000,50");
    expect(validatePropertyValues(formValues)).toBeNull();

    const payload = buildPropertyPayload(formValues, "fam-1");
    expect(payload.acquisitionDate).toBe("2020-05-14");
    expect(payload.declaredValue).toBe(1250000.5);
    expect(payload.marketValue).toBe(2000000);
  });

  it("rejeita data de aquisição inválida na validação", () => {
    const formValues = toPropertyFormValues({
      description: "Casa Praia",
      propertyCity: "Santos",
      acquisitionDate: "31/02/2024",
    });
    expect(validatePropertyValues(formValues)).toBe(
      "Data da aquisição inválida (use dd/mm/aaaa)."
    );
  });

  it.each([
    ["14/05/2020", "2020-05-14"],
    ["2020-05-14", "2020-05-14"],
    ["31/02/2024", null],
    ["", null],
  ])("parseDateBRToIso(%s) => %s", (rawValue, expected) => {
    expect(parseDateBRToIso(rawValue)).toBe(expected);
  });
});
