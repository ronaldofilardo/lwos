import type { MultiStateSuccessionResult } from "@shared/domain/itcmd-types";
import { formatBRL } from "@shared/validation/dinheiro";

export function ItcmdKpiSummary({
  result,
}: {
  result: MultiStateSuccessionResult;
}) {
  const isMultiSefaz = result.byState.length > 1;
  const costLabel = isMultiSefaz
    ? "Custo Total Sucessório (Multi-SEFAZ)"
    : "Custo Total Sucessório";

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div className="rounded-xl bg-lucathi-mist/40 p-4">
        <p className="text-xs font-medium text-lucathi-gray">
          Patrimônio sucessório total
        </p>
        <p className="mt-1 text-lg font-semibold tabular-nums text-lucathi-navy">
          {formatBRL(result.totalPatrimony)}
        </p>
        <p className="mt-0.5 text-[11px] text-lucathi-gray">
          Imóveis, sociedades e ativos dos patriarcas
        </p>
      </div>

      <div className="rounded-xl bg-status-warning-bg/70 p-4 border border-status-warning-border/50">
        <p className="text-xs font-medium text-status-warning-text/80">
          {costLabel}
        </p>
        <p className="mt-1 text-lg font-semibold tabular-nums text-status-warning-text">
          {formatBRL(result.totalTax)}
        </p>
        <p className="mt-0.5 text-[11px] text-status-warning-text/80">
          Soma real devida a todos os estados credores
        </p>
      </div>

      <div className="rounded-xl bg-lucathi-mist/40 p-4">
        <p className="text-xs font-medium text-lucathi-gray">
          Alíquota efetiva média global
        </p>
        <p className="mt-1 text-lg font-semibold tabular-nums text-lucathi-navy">
          {result.effectiveRate.toFixed(2)}%
        </p>
        <p className="mt-0.5 text-[11px] text-lucathi-gray">
          Carga real consolidada da sucessão
        </p>
      </div>
    </div>
  );
}