import { describe, expect, it } from "vitest";
import {
  isExamplePlaceholder,
  propertyFieldCopy,
  propertyOwnerFieldCopy,
  SELECT_PLACEHOLDER,
} from "./propertyFieldCopy";

const allCopyEntries = Object.entries({
  ...propertyFieldCopy,
  ...propertyOwnerFieldCopy,
});

describe("propertyFieldCopy (item 5.4 / 5.8)", () => {
  it.each(allCopyEntries)("campo %s tem label visível não vazio", (key, copy) => {
    expect(copy.label.trim(), `label de ${key}`).not.toBe("");
  });

  it.each(allCopyEntries)("placeholder de %s nunca repete o label", (key, copy) => {
    expect(copy.placeholder, `placeholder de ${key}`).not.toBe(copy.label);
  });

  it("não deixa «obrigatório» nos textos do imóvel", () => {
    expect(propertyFieldCopy.inscricaoImobiliaria.label).toBe(
      "Inscrição imobiliária"
    );
    expect(propertyFieldCopy.inscricaoImobiliaria.placeholder).not.toMatch(
      /obrigat/i
    );
  });

  it("mantém exemplos e máscaras nos campos de valores e observações", () => {
    expect(propertyFieldCopy.description).toEqual({
      label: "Descrição do imóvel",
      placeholder: "",
    });
    expect(propertyFieldCopy.uf).toEqual({
      label: "Estado",
      placeholder: "Selecione",
    });
    expect(propertyFieldCopy.registryOfficeNumber.placeholder).toBe("Selecione");
    expect(propertyFieldCopy.acquisitionDate.placeholder).toBe("dd/mm/aaaa");
    expect(propertyFieldCopy.declaredValue).toEqual({
      label: "Valor do IRPF/Balanço",
      placeholder: "R$ 0,00",
    });
    expect(propertyFieldCopy.itbiRate.placeholder).toBe("0,00%");
    expect(propertyFieldCopy.laudemioRate.placeholder).toBe("0,00%");
    expect(propertyFieldCopy.rentValue.label).toBe("Valor aluguel/arrendamento");
    expect(propertyFieldCopy.encumbranceType.label).toBe("Gravames/Restrições");
    expect(propertyFieldCopy.encumbranceNote.placeholder).toBe(
      "Ex.: Hipoteca em favor do Banco X"
    );
    expect(propertyFieldCopy.notes.placeholder).toBe(
      "Ex.: Informações adicionais"
    );
  });

  it("isExamplePlaceholder rejeita nomes de campo", () => {
    expect(isExamplePlaceholder("Cidade do imóvel")).toBe(false);
    expect(isExamplePlaceholder(SELECT_PLACEHOLDER)).toBe(true);
  });
});
