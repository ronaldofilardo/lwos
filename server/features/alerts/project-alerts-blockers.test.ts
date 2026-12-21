/**
 * @description Cobre o gate de conclusão de alertas da Fase 9.
 * @see server/features/alerts/project-alerts.ts
 */
import { describe, expect, it } from "vitest";
import { computeConclusionBlockers } from "./project-alerts";

const today = new Date("2026-06-15T12:00:00Z");

describe("computeConclusionBlockers", () => {
  const redCertidao = {
    scope: "PESSOA" as const,
    subjectId: "p1",
    type: "CND_FEDERAL",
    status: "POSITIVA",
    validUntil: null,
    subjectName: "Ana Silva",
  };

  it("bloqueia imóvel com gravame Pendente mesmo com justificativa", () => {
    const result = computeConclusionBlockers({
      certidoes: [],
      properties: [
        { id: "im1", description: "Casa de campo", encumbranceType: "PENDENTE" },
        { id: "im2", description: "Apartamento", encumbranceType: "NAO_HA" },
        { id: "im3", description: "Sítio", encumbranceType: "HIPOTECA" },
      ],
      justification: "só um teste",
      today,
    });
    expect(result.hardBlockers).toHaveLength(1);
    expect(result.hardBlockers[0]).toContain("Casa de campo");
    expect(result.hardBlockers[0]).toContain("gravame Pendente");
    expect(result.blockers).toEqual(result.hardBlockers);
  });

  it("exige justificativa para certidão em vermelho", () => {
    const semJustificativa = computeConclusionBlockers({
      certidoes: [redCertidao],
      properties: [],
      today,
    });
    expect(semJustificativa.redCertidoes).toEqual(["CND Federal de Ana Silva"]);
    expect(semJustificativa.blockers).toHaveLength(1);
    expect(semJustificativa.blockers[0]).toContain("Certidão em vermelho sem justificativa registrada");
    expect(semJustificativa.blockers[0]).toContain("CND Federal de Ana Silva");

    const comJustificativa = computeConclusionBlockers({
      certidoes: [redCertidao],
      properties: [],
      justification: "  certidão positiva já avaliada  ",
      today,
    });
    expect(comJustificativa.blockers).toHaveLength(0);
    expect(comJustificativa.redCertidoes).toHaveLength(1);
  });

  it("não bloqueia projeto sem gravame pendente e sem certidão vermelha", () => {
    const result = computeConclusionBlockers({
      certidoes: [
        { scope: "PESSOA", subjectId: "p1", status: "NEGATIVA", validUntil: null },
        { scope: "SOCIEDADE", subjectId: "s1", status: "PENDENTE", validUntil: null },
      ],
      properties: [{ id: "im1", description: "Casa", encumbranceType: "HIPOTECA" }],
      today,
    });
    expect(result).toEqual({ blockers: [], hardBlockers: [], redCertidoes: [] });
  });
});
