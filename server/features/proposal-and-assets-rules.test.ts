/**
 * @description Regras de propostas financeiras e demais ativos (Due Diligence).
 * @see server/features/proposals/proposal-types.ts
 * @see server/features/assets/assets-types.ts
 */
import { describe, expect, it } from "vitest";
import {
  acceptProposalSchema,
  counterProposalSchema,
  createProposalSchema,
  reviewCounterProposalSchema,
} from "./proposals/proposal-types";
import { createAssetSchema } from "./assets/assets-types";

describe("Proposta Financeira Autônoma & Contraproposta", () => {
  it("exige escopo com ao menos 10 caracteres e valor positivo", () => {
    expect(createProposalSchema.safeParse({
      familyId: "fam-1", scopeDescription: "Curto", proposedValue: -500,
    }).success).toBe(false);
    expect(createProposalSchema.safeParse({
      familyId: "fam-1",
      scopeDescription: "Planejamento sucessório completo, estruturação da holding e acordo de sócios.",
      proposedValue: 45000,
    }).success).toBe(true);
  });

  it("valida aceite de proposta", () => {
    expect(acceptProposalSchema.safeParse({
      proposalId: "prop-10", clientNotes: "Aceito as condições conforme reunião.",
    }).success).toBe(true);
  });

  it("valida formulário de contraproposta com valor e justificativa", () => {
    expect(counterProposalSchema.safeParse({
      proposalId: "prop-10", counterProposalValue: 38000,
      counterProposalNotes: "Solicito parcelamento em 4x sem juros e adequação do valor.",
    }).success).toBe(true);
  });

  it("valida decisão de deliberação do Sócio", () => {
    expect(reviewCounterProposalSchema.safeParse({
      proposalId: "prop-10", decision: "ACEITAR", notes: "Contraproposta aprovada pela diretoria.",
    }).success).toBe(true);
  });
});

describe("Demais Ativos (Due Diligence)", () => {
  it("valida cadastro de investimentos, veículos e participações", () => {
    expect(createAssetSchema.safeParse({
      familyId: "fam-1", category: "INVESTIMENTOS",
      description: "Carteira de CDBs e Tesouro Direto - XP",
      declaredValue: 1200000, ownerPersonId: "pessoa-1",
    }).success).toBe(true);
    expect(createAssetSchema.safeParse({
      familyId: "fam-1", category: "VEICULO_EMBARCACAO_AERONAVE",
      description: "BMW X5", declaredValue: 350000,
    }).success).toBe(false);
  });
});
