import { ItcmdCalculationSlice } from "@shared/domain/itcmd-types";
import { formatBRL } from "@shared/validation/dinheiro";

export function ItcmdMemoryBreakdown({
  slices,
  indexedUnitName,
  indexedUnitValue,
}: {
  slices: ItcmdCalculationSlice[];
  indexedUnitName?: string | null;
  indexedUnitValue?: number | null;
}) {
  if (slices.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-lucathi-line p-4 text-center text-xs text-lucathi-gray">
        Patrimônio isento ou sem faixas tributadas nesta UF.
      </div>
    );
  }

  return (
    <div className="space-y-3 pt-2">
      {indexedUnitName && indexedUnitValue && (
        <p className="text-[11px] text-lucathi-gray">
          * Valores de teto calculados com base na cotação de 1 {indexedUnitName} = <span className="tabular-nums">{formatBRL(indexedUnitValue)}</span>.
        </p>
      )}

      <div className="overflow-x-auto rounded-xl border border-lucathi-line/70 bg-card shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-lucathi-line bg-lucathi-mist/40 text-[11px] font-semibold text-lucathi-gray">
            <tr>
              <th className="px-3.5 py-2">Faixa</th>
              <th className="px-3.5 py-2">Intervalo do Patrimônio</th>
              <th className="px-3.5 py-2">Base na Faixa</th>
              <th className="px-3.5 py-2">Alíquota</th>
              <th className="px-3.5 py-2 text-right">Imposto da Faixa</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-lucathi-line/50">
            {slices.map(slice => (
              <tr key={slice.order} className="hover:bg-lucathi-mist/20">
                <td className="px-3.5 py-2.5 font-medium text-lucathi-navy">{slice.order}ª Faixa</td>
                <td className="px-3.5 py-2.5 tabular-nums text-lucathi-gray">
                  {formatBRL(slice.fromValue)} até {formatBRL(slice.toValue)}
                </td>
                <td className="px-3.5 py-2.5 font-medium tabular-nums text-lucathi-ink">{formatBRL(slice.sliceBase)}</td>
                <td className="px-3.5 py-2.5 font-semibold tabular-nums text-lucathi-navy">{slice.rate}%</td>
                <td className="px-3.5 py-2.5 text-right font-semibold tabular-nums text-lucathi-ink">
                  {formatBRL(slice.taxAmount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

