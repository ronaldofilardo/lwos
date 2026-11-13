import {
  getProjectAlertSummary,
  getConclusionBlockers,
  listProjectAlertLevels,
} from "../_internals/project-alerts-repository";
import type {
  ProjectAlertSummaryDTO,
  ConclusionBlockersDTO,
  ProjectAlertLevelDTO,
} from "../dto";

export async function obterResumoAlertasProjeto(
  familyId: string
): Promise<ProjectAlertSummaryDTO> {
  return getProjectAlertSummary(familyId);
}

export async function obterBloqueadoresConclusao(
  familyId: string,
  justification?: string | null
): Promise<ConclusionBlockersDTO> {
  const blockers = await getConclusionBlockers(familyId, justification);
  return { blockers };
}

export async function listarNiveisAlertasProjetos(
  familyIds: string[]
): Promise<ProjectAlertLevelDTO> {
  const levels = await listProjectAlertLevels(familyIds);
  return { levels };
}