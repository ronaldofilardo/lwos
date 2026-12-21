import { Cell, Pie, PieChart } from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { formatBRL } from "@/features/properties/propertyCardView";
import type { WealthBreakdown } from "@shared/domain/family-wealth-calculator";

const chartConfig = {
  properties: { label: "Imóveis", color: "var(--chart-1)" },
  companies: { label: "Sociedades", color: "var(--chart-2)" },
  otherAssets: { label: "Demais ativos", color: "var(--chart-3)" },
} satisfies ChartConfig;

const CATEGORIES = [
  { key: "properties", label: "Imóveis", color: "var(--chart-1)" },
  { key: "companies", label: "Sociedades", color: "var(--chart-2)" },
  { key: "otherAssets", label: "Demais ativos", color: "var(--chart-3)" },
] as const;

/** Proporção (R$ e %) das 3 categorias do patrimônio dos patriarcas. */
export function FamilyWealthPieChart({
  wealth,
}: {
  wealth: WealthBreakdown;
}) {
  const chartSlices = CATEGORIES.map(category => ({
    key: category.key,
    label: category.label,
    value: wealth[category.key],
    fill: category.color,
  }));
  const percent = (value: number) =>
    wealth.total > 0 ? (value / wealth.total) * 100 : 0;

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lucathi-gray font-subtitle">
        Composição do patrimônio
      </p>
      <ChartContainer config={chartConfig} className="mx-auto mt-2 h-[240px] w-full">
        <PieChart>
          <ChartTooltip
            content={
              <ChartTooltipContent
                hideLabel
                formatter={value => formatBRL(Number(value)) ?? "—"}
              />
            }
          />
          <Pie
            data={chartSlices}
            dataKey="value"
            nameKey="key"
            innerRadius={55}
            outerRadius={105}
            paddingAngle={2}
            strokeWidth={1}
          >
            {chartSlices.map(slice => (
              <Cell key={slice.key} fill={slice.fill} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
      <ul className="mt-2 space-y-1.5">
        {chartSlices.map(slice => (
          <li key={slice.key} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex items-center gap-2 text-lucathi-gray">
              <span
                className="size-2.5 rounded-full"
                style={{ backgroundColor: slice.fill }}
              />
              {slice.label}
            </span>
            <span className="text-lucathi-navy">
              {formatBRL(slice.value) ?? "R$ 0,00"}
              <span className="ml-2 text-xs text-lucathi-gray">
                {percent(slice.value).toLocaleString("pt-BR", {
                  maximumFractionDigits: 1,
                })}
                %
              </span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}