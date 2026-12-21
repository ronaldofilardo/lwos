/**
 * @description Agregação patrimonial: visão dos Patriarcas e bordas.
 * @see shared/domain/family-wealth-calculator.ts
 */
import { describe, expect, it } from "vitest";
import { computePatriarchWealth, isPatriarch, type WealthInput } from "./family-wealth-calculator";

const input: WealthInput = {
  people: [
    { id: "p1", fullName: "Titular", vinculo: "TITULAR", isPrimaryContact: true },
    { id: "p2", fullName: "Cônjuge", vinculo: "CONJUGE" },
    { id: "p3", fullName: "Filho", vinculo: "FILHO" },
  ],
  properties: [
    { id: "prop1", marketValue: "1000000.00", irpfBalanceValue: "500000.00", rentValue: "5000.00", utility: "LOCACAO_ARRENDAMENTO", itbiRate: "2.00", emolumentsValue: "10000.00", hasLaudemio: false },
    { id: "prop2", marketValue: 400_000 },
    { id: "prop3", marketValue: 300_000 },
  ],
  owners: [
    { propertyId: "prop1", personId: "p1", ownershipPercentage: "50.00" },
    { propertyId: "prop1", personId: "p2", ownershipPercentage: "50.00" },
    { propertyId: "prop2", companyId: "c1", ownershipPercentage: "100.00" },
    { propertyId: "prop3", personId: "p3", ownershipPercentage: "100.00" },
  ],
  companies: [{
    id: "c1", legalName: "Holding", cashAndEquivalents: "100000.00",
    inventory: null, accountsReceivable: null, investments: null, fixedAssets: null,
    retainedEarnings: null, taxLiabilities: null, laborLiabilities: null, financing: null,
  }],
  shares: [{ companyId: "c1", personId: "p1", percentage: "60.00" }, { companyId: "c1", personId: "p2", percentage: "40.00" }],
  assets: [{ ownerPersonId: "p1", declaredValue: "50000.00" }, { ownerPersonId: "p3", declaredValue: "20000.00" }],
};

describe("family-wealth-calculator — patriarcas", () => {
  it("reconhece titular, cônjuge e contato principal e exclui demais", () => {
    expect(isPatriarch({ id: "a", fullName: "A", vinculo: "TITULAR" })).toBe(true);
    expect(isPatriarch({ id: "b", fullName: "B", vinculo: "CONJUGE" })).toBe(true);
    expect(isPatriarch({ id: "c", fullName: "C", isPrimaryContact: true })).toBe(true);
    expect(isPatriarch({ id: "d", fullName: "D", vinculo: "FILHO" })).toBe(false);
    expect(isPatriarch({ id: "e", fullName: "E", vinculo: "NETO" })).toBe(false);
    expect(isPatriarch({ id: "f", fullName: "F", vinculo: "BISNETO" })).toBe(false);
    expect(isPatriarch({ id: "g", fullName: "G", vinculo: null })).toBe(false);
  });

  it("soma o patrimônio dos patriarcas pela cota-parte", () => {
    expect(computePatriarchWealth(input)).toEqual({ properties: 1_000_000, companies: 500_000, otherAssets: 50_000, total: 1_550_000 });
    expect(computePatriarchWealth({ ...input, people: [{ id: "p3", fullName: "Filho", vinculo: "FILHO" }] }))
      .toEqual({ properties: 0, companies: 0, otherAssets: 0, total: 0 });
  });

  it("trata shares sem sócio, empresas nulas e ativos sem valor", () => {
    const result = computePatriarchWealth({
      people: [{ id: "p1", fullName: "Titular", vinculo: "TITULAR" }],
      properties: [{ id: "prop1", marketValue: 100_000 }],
      owners: [
        { propertyId: "prop1", personId: "p1", ownershipPercentage: 50 },
        { propertyId: null, personId: "p1", ownershipPercentage: 50 },
        { propertyId: "prop1", personId: null, companyId: "c1", ownershipPercentage: 50 },
        { propertyId: "inexistente", personId: "p1", ownershipPercentage: 50 },
      ],
      companies: [],
      shares: [{ companyId: "c_unknown", personId: "p1", percentage: 50 }, { companyId: "c_unknown", personId: null, percentage: 50 }],
      assets: [{ ownerPersonId: "p1", declaredValue: null }],
    });
    expect(result).toEqual({ properties: 50_000, companies: 0, otherAssets: 0, total: 50_000 });
  });
});
