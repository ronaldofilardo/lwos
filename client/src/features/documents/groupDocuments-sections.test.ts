/**
 * @description Seções da matriz documental e separação entre documentos e certidões.
 * @see client/src/features/documents/DocumentPanel.tsx
 */
import { describe, expect, it } from "vitest";
import {
  buildDocumentSections,
  groupDocumentsByMember,
  type DocumentRow,
} from "./groupDocuments";

const doc = (
  partial: Partial<DocumentRow> & Pick<DocumentRow, "id" | "entityType" | "entityId">
): DocumentRow => ({
  familyId: "f1",
  category: "CPF/RG ou CNH",
  status: "PENDENTE",
  currentVersion: 0,
  rejectionReason: null,
  dispensationReason: null,
  dispensedAt: null,
  validUntil: null,
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
  ...partial,
});

describe("buildDocumentSections", () => {
  const ctx = {
    familyName: "Família Costa",
    people: [{ id: "p1", fullName: "Ana Costa", vinculo: "TITULAR" as const }],
    properties: [{ id: "im1", description: "Apto Jardins" }],
    companies: [{ id: "soc1", legalName: "Costa Holding" }],
    assets: [{ id: "at1", description: "Ações Itaú" }],
  };

  it("organiza as 4 seções na ordem Família, Imóveis, Sociedades e Ativos", () => {
    const groups = groupDocumentsByMember(
      [
        doc({ id: "d1", entityType: "FAMILIA", entityId: "f1" }),
        doc({ id: "d2", entityType: "PESSOA", entityId: "p1" }),
        doc({ id: "d3", entityType: "IMOVEL", entityId: "im1" }),
        doc({ id: "d4", entityType: "SOCIEDADE", entityId: "soc1" }),
        doc({ id: "d5", entityType: "ATIVO", entityId: "at1" }),
      ],
      ctx
    );
    const sections = buildDocumentSections(groups);
    expect(sections.map(section => section.key)).toEqual(["FAMILIARES", "IMOVEL", "SOCIEDADE", "ATIVO"]);
    expect(sections[0].title).toBe("Família (Pessoas)");
    expect(sections[0].groups.map(group => group.title)).toEqual(["Família Costa", "Ana Costa"]);
    expect(sections[1].groups).toHaveLength(1);
    expect(sections[3].groups[0].title).toBe("Ações Itaú");
  });

  it("omite seções vazias", () => {
    const groups = groupDocumentsByMember([doc({ id: "d1", entityType: "PESSOA", entityId: "p1" })], ctx);
    const sections = buildDocumentSections(groups);
    expect(sections).toHaveLength(1);
    expect(sections[0].key).toBe("FAMILIARES");
  });
});

describe("documentos × certidões em seções separadas", () => {
  const ctx = {
    familyName: "Família Costa",
    people: [{ id: "p1", fullName: "Ana Costa", vinculo: "TITULAR" as const }],
    properties: [],
    companies: [{ id: "soc1", legalName: "Costa Holding" }],
  };

  it("separa certidões do mesmo membro em seção própria", () => {
    const groups = groupDocumentsByMember(
      [
        doc({ id: "d1", entityType: "PESSOA", entityId: "p1", category: "Certidão de casamento" }),
        doc({ id: "d2", entityType: "PESSOA", entityId: "p1", category: "CNDT", isCertidao: true }),
        doc({ id: "d3", entityType: "SOCIEDADE", entityId: "soc1", category: "CNAT", isCertidao: true }),
      ],
      ctx
    );
    const sections = buildDocumentSections(groups);
    expect(sections.map(section => section.key)).toEqual(["FAMILIARES", "FAMILIARES_CERTIDOES", "SOCIEDADE_CERTIDOES"]);
    expect(sections[0].groups[0].documents.map(entry => entry.category)).toEqual(["Certidão de casamento"]);
    expect(sections[1].groups[0].documents.map(entry => entry.category)).toEqual(["CNDT"]);
    expect(sections[1].groups[0].kind).toBe("CERTIDAO");
  });

  it("Certidão de casamento é documento e não entra na seção de certidões", () => {
    const groups = groupDocumentsByMember(
      [doc({ id: "d1", entityType: "PESSOA", entityId: "p1", category: "Certidão de casamento" })],
      ctx
    );
    const sections = buildDocumentSections(groups);
    expect(sections).toHaveLength(1);
    expect(sections[0].key).toBe("FAMILIARES");
  });
});
