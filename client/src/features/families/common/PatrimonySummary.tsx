import { useMemo } from "react";
import { MetricCard } from "@/components/lucathi/MetricCard";
import { trpc } from "@/lib/trpc";
import { formatBRL } from "@/features/properties/propertyCardView";
import { computePatriarchWealth } from "@shared/domain/family-wealth-calculator";

/**
 * Totalização patrimonial do projeto (aba Patrimônio).
 *
 * Imóveis de titularidade de empresas entram exclusivamente no valor de
 * mercado da sociedade (computePatriarchWealth), evitando dupla contagem.
 */
export function PatrimonySummary({ familyId }: { familyId: string }) {
  const { data: calcInput, isLoading } = trpc.calculations.getData.useQuery({ familyId });
  const wealth = useMemo(() => {
    if (!calcInput) return null;
    return computePatriarchWealth(calcInput);
  }, [calcInput]);

  const money = (value: number | undefined) =>
    isLoading ? "—" : (formatBRL(value ?? 0) ?? "—");

  return (
    <div className="space-y-3">
      <h3 className="font-display text-xl text-lucathi-navy">
        Patrimônio total da Família
      </h3>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Imóveis" value={money(wealth?.properties)} />
        <MetricCard label="Sociedades" value={money(wealth?.companies)} />
        <MetricCard label="Demais ativos" value={money(wealth?.otherAssets)} />
        <MetricCard label="Total patrimonial" value={money(wealth?.total)} />
      </div>
    </div>
  );
}
