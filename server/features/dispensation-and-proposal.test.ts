/**
 * @description Regras de dispensa documental e imóveis sem matrícula.
 * @see server/features/documents/document-types.ts
 * @see server/features/properties/property-types.ts
 */
import { describe, expect, it } from "vitest";
import { dispenseDocumentSchema } from "./documents/document-types";
import { propertyInputSchema } from "./properties/property-types";

describe("Regras de Negócio — Dispensa e Imóveis", () => {
  describe("Dispensa Documental Formalizada", () => {
    it("rejeita dispensa com justificativa vazia ou menor que 3 caracteres", () => {
      const result = dispenseDocumentSchema.safeParse({ documentId: "doc-123", reason: "  " });
      expect(result.success).toBe(false);
    });

    it("aceita dispensa com justificativa jurídica/prática válida", () => {
      const result = dispenseDocumentSchema.safeParse({
        documentId: "doc-123",
        reason: "Empresa inativa sem faturamento há mais de 5 anos; balanço dispensado por ata.",
        requestedBy: "usr-analista-1",
      });
      expect(result.success).toBe(true);
      expect(result.data?.reason).toContain("Empresa inativa");
    });
  });

  describe("Imóveis sem Matrícula (Construção / Posse)", () => {
    it("exige documento alternativo e justificativa quando hasRegistration for false", () => {
      expect(propertyInputSchema.safeParse({
        familyId: "fam-1", description: "Apartamento na Planta Edifício Horizon",
        propertyCity: "São Paulo", hasRegistration: false,
      }).success).toBe(false);
    });

    it("aceita imóvel sem matrícula com Escritura Pública e justificativa", () => {
      expect(propertyInputSchema.safeParse({
        familyId: "fam-1", description: "Apartamento na Planta Edifício Horizon",
        propertyCity: "São Paulo", hasRegistration: false,
        alternativeDocType: "ESCRITURA_PUBLICA",
        noRegistrationReason: "Empreendimento em fase de habite-se; matrícula individualizada em trâmite no 4º RGI.",
      }).success).toBe(true);
    });

    it("aceita imóvel sem matrícula com Contrato de Compra e Venda", () => {
      expect(propertyInputSchema.safeParse({
        familyId: "fam-1", description: "Lote em Condomínio Fechado",
        propertyCity: "Campinas", hasRegistration: false,
        alternativeDocType: "CONTRATO_COMPRA_VENDA",
        noRegistrationReason: "Loteamento em regularização registral.",
      }).success).toBe(true);
    });

    it("aceita imóvel normal com matrícula", () => {
      expect(propertyInputSchema.safeParse({
        familyId: "fam-1", description: "Casa Residencial Morumbi",
        propertyCity: "São Paulo", hasRegistration: true,
        registrationNumber: "123.456", registryOffice: "11º Oficial de Registro de Imóveis",
      }).success).toBe(true);
    });
  });
});
