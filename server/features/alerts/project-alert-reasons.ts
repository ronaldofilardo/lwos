import { CERTIDAO_TYPE_LABELS } from "../certidoes/certidao-types";
import { certidaoAlertLevel, subjectAlertKey, type AlertLevel, type CertidaoAlertRow } from "./project-alerts";
import { formatDateOnlyBR } from "../../../shared/validation/datas";

function resolveSituation(row: CertidaoAlertRow, todayIso: string): string {
  if (row.status === "POSITIVA") return "positiva";
  if (row.status === "SOMENTE_FISICA") return "somente física";
  if (row.status === "PENDENTE") return "pendente";
  if (!row.validUntil) return "";
  const iso = String(row.validUntil).slice(0, 10);
  return iso < todayIso ? `vencida em ${formatDateOnlyBR(iso)}` : "";
}

export function computeSubjectReasons(
  rows: CertidaoAlertRow[],
  today = new Date()
): Record<string, string[]> {
  const todayIso = today.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const grouped: Record<string, { level: AlertLevel; reason: string }[]> = {};
  for (const row of rows) {
    const level = certidaoAlertLevel(row.status, row.validUntil, today);
    if (level === "NENHUM") continue;
    const key = subjectAlertKey(row.scope, row.subjectId);
    const typeLabel = row.type
      ? (CERTIDAO_TYPE_LABELS[row.type as keyof typeof CERTIDAO_TYPE_LABELS] ?? row.type)
      : "Certidão";
    const situation = resolveSituation(row, todayIso);
    if (!situation) continue;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push({ level, reason: `${typeLabel} — ${situation}` });
  }
  const result: Record<string, string[]> = {};
  for (const [key, entries] of Object.entries(grouped)) {
    entries.sort((left, right) =>
      left.level === "VERMELHO" && right.level !== "VERMELHO"
        ? -1
        : right.level === "VERMELHO" && left.level !== "VERMELHO"
          ? 1
          : 0
    );
    result[key] = entries.map(entry => entry.reason);
  }
  return result;
}
