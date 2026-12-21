import { useState } from "react";
import {
  Table,
  TableBody,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatBRL } from "@/features/properties/propertyCardView";
import type { ComparisonRow, PropertyTaxRow } from "../types";
import { PropertyTaxDetailModal } from "./PropertyTaxDetailModal";
import { PropertyTaxItemRow } from "./PropertyTaxItemRow";
import { CompanyTaxItemRow } from "./CompanyTaxItemRow";

export function PropertyTaxComparisonTable({
  rows = [],
}: {
  rows: (ComparisonRow | PropertyTaxRow)[];
}) {
  const [selected, setSelected] = useState<PropertyTaxRow | null>(null);

  const comparisonRows: ComparisonRow[] = rows.map(row =>
    "kind" in row ? row : { kind: "property" as const, entry: row }
  );

  const totalMarket = comparisonRows.reduce(
    (sum, row) => sum + row.entry.marketValue,
    0
  );

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-lucathi-gray font-subtitle">
            Comparativo Por Imóvel - PF
          </h3>
        </div>
        {comparisonRows.length > 0 ? (
          <div className="rounded-xl bg-lucathi-mist px-3 py-2 text-right">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-lucathi-gray font-subtitle">
              Total de mercado
            </p>
            <p className="text-sm font-semibold text-lucathi-navy">
              {formatBRL(totalMarket) ?? "—"}
            </p>
          </div>
        ) : null}
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-lucathi-line/70">
        <Table>
          <TableHeader className="bg-lucathi-mist/50">
            <TableRow>
              <TableHead className="min-w-[160px]">Imóvel</TableHead>
              <TableHead className="min-w-[140px]">Proprietário(a)</TableHead>
              <TableHead className="text-right">Valor de mercado</TableHead>
              <TableHead className="text-center">Desinvestir</TableHead>
              <TableHead className="text-right">Receita de locação</TableHead>
              <TableHead className="text-right">Custo de integralização</TableHead>
              <TableHead
                className="text-right cursor-help"
                title="Economia anual gerada na locação pela PJ em comparação com a PF"
              >
                Economia PJ/ano
              </TableHead>
              <TableHead
                className="text-center cursor-help"
                title="Tempo necessário para a economia tributária na locação pagar o custo de integralização"
              >
                Payback
              </TableHead>
              <TableHead className="w-[110px]" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {comparisonRows.map((row, idx) =>
              row.kind === "property" ? (
                <PropertyTaxItemRow
                  key={row.entry.propertyId}
                  row={row.entry}
                  onSelect={setSelected}
                />
              ) : (
                <CompanyTaxItemRow
                  key={`comp-${row.entry.companyId}-${idx}`}
                  row={row.entry}
                />
              )
            )}
          </TableBody>
        </Table>

        {!comparisonRows.length ? (
          <p className="p-4 text-center text-sm text-lucathi-gray">
            Cadastre imóveis na aba Patrimônio para visualizar o comparativo.
          </p>
        ) : null}
      </div>

      <PropertyTaxDetailModal
        property={selected}
        onClose={() => setSelected(null)}
      />
    </section>
  );
}
