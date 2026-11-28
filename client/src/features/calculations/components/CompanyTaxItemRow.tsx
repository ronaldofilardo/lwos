import { TableCell, TableRow } from "@/components/ui/table";
import { formatBRL } from "@/features/properties/propertyCardView";
import type { CompanyTaxRow } from "../types";

export function CompanyTaxItemRow({ row }: { row: CompanyTaxRow }) {
  return (
    <TableRow className="bg-lucathi-mist/20">
      <TableCell className="font-medium text-lucathi-navy">
        <div>{row.legalName}</div>
        <span className="text-[11px] text-lucathi-gray">
          {row.propertyCount} imóvel(is) integralizado(s)
        </span>
      </TableCell>

      <TableCell className="text-xs text-lucathi-navy">
        {row.ownersLabel || "—"}
      </TableCell>

      <TableCell className="text-right tabular-nums">
        {formatBRL(row.marketValue) ?? "—"}
      </TableCell>

      <TableCell className="text-center text-xs text-lucathi-gray">
        —
      </TableCell>

      <TableCell className="text-right tabular-nums">
        {row.totalRentalRevenue > 0 ? formatBRL(row.totalRentalRevenue) ?? "—" : "—"}
      </TableCell>

      <TableCell className="text-right text-xs font-semibold text-lucathi-gray">
        N/A
      </TableCell>

      <TableCell className="text-right text-xs text-lucathi-gray">
        —
      </TableCell>

      <TableCell className="text-center text-xs text-lucathi-gray">
        —
      </TableCell>

      <TableCell className="text-right text-xs text-lucathi-gray">
        —
      </TableCell>
    </TableRow>
  );
}
