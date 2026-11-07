import type { AlertLevel } from "./project-alerts";

export interface ProjectAlertSummaryDTO {
  bySubject: Record<string, AlertLevel>;
  reasonsBySubject: Record<string, string[]>;
  counts: { vermelho: number; amarelo: number };
  pendenteGravames: { propertyId: string; description: string }[];
  redCertidoes: string[];
  hardBlockers: string[];
  blockers: string[];
  canConclude: boolean;
}

export interface ConclusionBlockersDTO {
  blockers: string[];
}

export interface ProjectAlertLevelDTO {
  levels: Record<string, AlertLevel>;
}