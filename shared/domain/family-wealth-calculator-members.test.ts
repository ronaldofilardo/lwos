/**
 * @description Agregação patrimonial por membro, sociedades e totais por proprietário.
 * @see shared/domain/family-wealth-calculator.ts
 */
import { describe, expect, it } from "vitest";
import {
  computeCompanyMarketValues,
  computeCompanyPropertyValues,
  computeMembersWealth,
  computePropertyOwnerTotals,
  shareOfValue,
  type WealthInput,
} from "./family-wealth-calculator";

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

describe("family-wealth-calculator — membros, sociedades e proprietários", () => {
  it("lista todos os membros e tolera valores nulos", () => {
    const rows = computeMembersWealth(input);
    expect(rows.map(row => row.personName)).toEqual(["Titular", "Cônjuge", "Filho"]);
    expect(rows[0]).toEqual({ personId: "p1", personName: "Titular", properties: 500_000, companies: 300_000, otherAssets: 50_000, total: 850_000 });
    expect(rows[1].total).toBe(700_000);
    expect(rows[2].total).toBe(320_000);
    expect(computeMembersWealth({
      people: [{ id: "p1", fullName: "Membro" }], properties: [],
      owners: [{ propertyId: "inexistente", personId: "p1", ownershipPercentage: 100 }],
      companies: [], shares: [{ companyId: "c_x", personId: "p1", percentage: 50 }],
      assets: [{ ownerPersonId: "p1", declaredValue: null }],
    })[0].total).toBe(0);
  });

  it("pondera imóveis da sociedade e ignora donos inválidos", () => {
    expect([...computeCompanyPropertyValues(input.properties, input.owners)]).toEqual([["c1", 400_000]]);
    expect(computeCompanyPropertyValues(input.properties, [{ propertyId: "prop2", companyId: "c1", ownershipPercentage: "40.00" }]).get("c1")).toBe(160_000);
    expect(computeCompanyMarketValues(input.companies, input.properties, input.owners).get("c1")).toBe(500_000);
    expect(computeCompanyMarketValues([{ id: "c_vazia", legalName: "Vazia", propertyValue: 0 }], [], []).get("c_vazia")).toBe(0);
    expect(computeCompanyPropertyValues([{ id: "prop1", marketValue: 100_000 }], [
      { propertyId: "prop1", personId: "p1", ownershipPercentage: 100 },
      { propertyId: "prop_x", companyId: "c1", ownershipPercentage: 100 },
    ]).size).toBe(0);
  });

  it("pondera as 4 colunas de totais por proprietário e arredonda centavos", () => {
    const rows = computePropertyOwnerTotals(input);
    expect(rows[0]).toEqual({ personId: "p1", personName: "Titular", irpfValue: 250_000, marketValue: 500_000, monthlyRent: 2_500, integralizationCost: 15_000 });
    expect(rows[1]).toEqual({ ...rows[0], personId: "p2", personName: "Cônjuge" });
    expect(rows[2]).toEqual({ personId: "p3", personName: "Filho", irpfValue: 0, marketValue: 300_000, monthlyRent: 0, integralizationCost: 0 });
    expect(shareOfValue(100, 33.33)).toBe(33.33);
    expect(shareOfValue(null, 50)).toBe(0);
    expect(shareOfValue("1000.00", "12.50")).toBe(125);
  });
});
