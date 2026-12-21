/**
 * @description Valida schemas de titularidade de imóvel e semáforo de gravames.
 * @see server/features/properties/property-types.ts
 */
import { describe, expect, it } from "vitest";
import { isEncumbranceRed, propertyOwnerInputSchema, propertyOwnerUpdateSchema } from "./property-types";

describe("propertyOwnerInputSchema — pessoa ou sociedade", () => {
  it("aceita exatamente pessoa ou sociedade", () => {
    expect(propertyOwnerInputSchema.parse({ propertyId: "imovel-1", personId: "p1", ownershipPercentage: 60, rightType: "PROPRIEDADE" }).personId).toBe("p1");
    expect(propertyOwnerInputSchema.parse({ propertyId: "imovel-1", companyId: "hold-1", ownershipPercentage: 40, rightType: "USUFRUTO" }).companyId).toBe("hold-1");
  });

  it("recusa sem dono ou com dois donos", () => {
    expect(() => propertyOwnerInputSchema.parse({ propertyId: "imovel-1", ownershipPercentage: 50, rightType: "PROPRIEDADE" })).toThrow(/exatamente um dono/);
    expect(() => propertyOwnerInputSchema.parse({ propertyId: "imovel-1", personId: "p1", companyId: "hold-1", ownershipPercentage: 50, rightType: "PROPRIEDADE" })).toThrow(/exatamente um dono/);
  });
});

describe("propertyOwnerUpdateSchema", () => {
  it("permite atualização sem troca de dono e recusa dois donos", () => {
    expect(propertyOwnerUpdateSchema.parse({ propertyId: "imovel-1", ownerId: "own-1", ownershipPercentage: 30 }).ownershipPercentage).toBe(30);
    expect(() => propertyOwnerUpdateSchema.parse({ propertyId: "imovel-1", ownerId: "own-1", personId: "p1", companyId: "hold-1" })).toThrow(/exatamente um dono/);
  });
});

describe("isEncumbranceRed — semáforo", () => {
  it("verde em Não há; amarelo em Pendente/N/A/ausente; vermelho nos gravames", () => {
    expect(isEncumbranceRed("NAO_HA")).toBe(false);
    expect(isEncumbranceRed("PENDENTE")).toBe(false);
    expect(isEncumbranceRed("NA")).toBe(false);
    expect(isEncumbranceRed(null)).toBe(false);
    expect(isEncumbranceRed(undefined)).toBe(false);
    expect(isEncumbranceRed("HIPOTECA")).toBe(true);
    expect(isEncumbranceRed("PENHORA")).toBe(true);
    expect(isEncumbranceRed("OUTROS")).toBe(true);
    expect(isEncumbranceRed("ALIENACAO_FIDUCIARIA")).toBe(true);
  });
});
