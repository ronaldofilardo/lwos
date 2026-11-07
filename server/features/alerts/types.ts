import type { AlertLevel } from "./project-alerts";

export type ProjectAlertSummary = {
  bySubject: Record<string, AlertLevel>;
  reasonsBySubject: Record<string, string[]>;
  counts: { vermelho: number; amarelo: number };
  pendenteGravames: { propertyId: string; description: string }[];
  redCertidoes: string[];
  hardBlockers: string[];
  blockers: string[];
  canConclude: boolean;
};

export type ConclusionBlockers = string[];

export type ProjectAlertLevel = Record<string, AlertLevel>;