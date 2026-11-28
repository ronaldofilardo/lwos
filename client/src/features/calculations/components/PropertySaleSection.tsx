import { formatBRL } from "@/features/properties/propertyCardView";
import type { PropertyTaxRow } from "../types";
import { PropertyTaxBadge } from "./PropertyTaxBadge";

export function PropertySaleSection({ property }: { property: PropertyTaxRow }) {
  const diff = property.adjustedSaleDifference ?? property.saleIrDifference;
  const isPjMoreExpensive = diff > 0;
  const isPfMoreExpensive = diff < 0;

  return (
    <div className="rounded-xl border border-lucathi-line/70 bg-lucathi-mist/40 p-4">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-lucathi-navy font-subtitle">
          2. Cenário de Alienação (Venda PF × PJ)
        </h4>
        <PropertyTaxBadge recommendation={property.recommendation} />
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg bg-card p-3 border border-lucathi-line/60">
          <p className="text-xs text-lucathi-gray">Venda PJ + Integralização</p>
          <p className="mt-1 font-semibold text-sm text-lucathi-navy tabular-nums">
            {formatBRL(property.saleIrpjCsll + property.integralizationCost) ?? "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-lucathi-gray">
            IRPJ/CSLL + Custos de transferência
          </p>
        </div>

        <div className="rounded-lg bg-card p-3 border border-lucathi-line/60">
          <p className="text-xs text-lucathi-gray">Venda pela PF (GCAP)</p>
          <p className="mt-1 font-semibold text-sm text-lucathi-navy tabular-nums">
            {formatBRL(property.irGcapValue) ?? "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-lucathi-gray">
            IR Ganho de Capital informado
          </p>
        </div>

        <div className="rounded-lg bg-card p-3 border border-lucathi-line/60">
          <p className="text-xs text-lucathi-gray">Diferença Total (PJ − PF)</p>
          <p
            className={`mt-1 font-semibold text-sm tabular-nums ${
              isPjMoreExpensive
                ? "text-status-warning-text"
                : isPfMoreExpensive
                  ? "text-status-success-text"
                  : "text-lucathi-navy"
            }`}
          >
            {formatBRL(diff) ?? "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-lucathi-gray">
            {isPjMoreExpensive
              ? "Vender pela PJ custa mais"
              : isPfMoreExpensive
                ? "Vender pela PJ custa menos"
                : "Valores equivalentes"}
          </p>
        </div>
      </div>
    </div>
  );
}