import { formatBRL } from "@/features/properties/propertyCardView";
import { toNumberOrNull } from "@shared/domain/company-valuation";

type PillarCalcInput = {
  peopleCount: number;
  docs: Array<{ status: string }>;
  properties: Array<{ marketValue?: string | number | null }>;
  companyCount: number;
  assets: Array<{ declaredValue?: string | number | null }>;
  certRed: number;
  certYellow: number;
  isLoading: boolean;
};

function computeTotals(input: PillarCalcInput) {
  const docsOk = input.docs.filter(doc => doc.status !== "PENDENTE").length;
  const docsTotal = input.docs.length;
  const certFactor = input.certRed === 0 ? 100 : Math.max(0, 100 - input.certRed * 20);
  const ddPct = docsTotal === 0 ? 0 : Math.round(((docsOk / docsTotal) * 100 + certFactor) / 2);
  const propTotal = input.properties.reduce((sum, prop) => sum + (toNumberOrNull(prop.marketValue) ?? 0), 0);
  const assetTotal = input.assets.reduce((sum, asset) => sum + (toNumberOrNull(asset.declaredValue) ?? 0), 0);
  const rentals = input.properties.filter(prop => (prop as Record<string, unknown>).utility === "LOCACAO_ARRENDAMENTO").length;
  return { docsOk, docsTotal, ddPct, propTotal, assetTotal, rentals, hasHolding: input.companyCount > 0 };
}

function buildDueDiligenceLabels(input: PillarCalcInput, totals: ReturnType<typeof computeTotals>) {
  const certTotal = input.certRed + input.certYellow;
  const certSummary =
    certTotal === 0
      ? "Nenhuma"
      : `${input.certRed} vermelha(s), ${input.certYellow} amarela(s)`;
  const docsStatus = (totals.docsTotal === 0 ? "empty" : totals.docsOk === totals.docsTotal ? "ok" : "warn") as "empty" | "warn" | "ok";
  if (input.isLoading) {
    return {
      ddBadge: "—", progressValue: 0, peopleLabel: "—", docsLabel: "—", certLabel: "—",
      peopleStatus: (input.peopleCount > 0 ? "ok" : "empty") as "ok" | "empty",
      certStatus: "empty" as "empty" | "warn" | "ok", docsStatus,
    };
  }
  return {
    ddBadge: `${totals.ddPct}%`, progressValue: totals.ddPct,
    peopleLabel: String(input.peopleCount), docsLabel: `${totals.docsOk} / ${totals.docsTotal}`,
    certLabel: certSummary, peopleStatus: (input.peopleCount > 0 ? "ok" : "empty") as "ok" | "empty",
    certStatus: (input.certRed > 0 ? "warn" : "ok") as "empty" | "warn" | "ok", docsStatus,
  };
}

function buildPatrimonyLabels(input: PillarCalcInput, totals: ReturnType<typeof computeTotals>) {
  const money = (amount: number) => formatBRL(amount) ?? "R$ 0";
  const pick = (ready: boolean, label: string) => (ready ? label : "—");
  const ready = !input.isLoading;
  return {
    propLabel: pick(ready, `${input.properties.length} · ${money(totals.propTotal)}`),
    propStatus: (input.properties.length > 0 ? "ok" : "empty") as "ok" | "empty",
    assetLabel: pick(ready, `${input.assets.length} · ${money(totals.assetTotal)}`),
    assetStatus: (input.assets.length > 0 ? "ok" : "empty") as "ok" | "empty",
    companyLabel: pick(ready, totals.hasHolding ? `${input.companyCount} cadastrada(s)` : "Nenhuma"),
    companyStatus: (totals.hasHolding ? "ok" : "empty") as "ok" | "empty",
    rentalLabel: pick(ready, totals.rentals > 0 ? `${totals.rentals} locado(s)` : "Nenhum"),
    rentalStatus: (totals.rentals > 0 ? "ok" : "empty") as "ok" | "empty",
    holdingCoverageLabel: totals.hasHolding ? "Identificada" : "Não identificada",
    holdingCoverageStatus: (totals.hasHolding ? "ok" : "warn") as "ok" | "warn",
  };
}

export function computePillarMetrics(input: PillarCalcInput) {
  const totals = computeTotals(input);
  return { ...totals, ...buildDueDiligenceLabels(input, totals), ...buildPatrimonyLabels(input, totals) };
}
