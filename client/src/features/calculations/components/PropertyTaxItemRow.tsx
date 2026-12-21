import { FileText } from "lucide-react";
import { TableCell, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { formatBRL } from "@/features/properties/propertyCardView";
import type { PropertyTaxRow } from "../types";
import { PropertyTaxBadge } from "./PropertyTaxBadge";

function PaybackBadge({ years, isRental }: { years: number; isRental: boolean }) {
  if (!isRental || years === 0) return <span className="text-lucathi-gray">—</span>;

  const color =
    years <= 3
      ? "bg-status-success-bg text-status-success-text border-status-success-border"
      : years <= 7
        ? "bg-status-info-bg text-status-info-text border-status-info-border"
        : "bg-status-warning-bg text-status-warning-text border-status-warning-border";

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ${color}`}
    >
      {years.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}a
    </span>
  );
}

export function PropertyTaxItemRow({
  row,
  onSelect,
}: {
  row: PropertyTaxRow;
  onSelect: (row: PropertyTaxRow) => void;
}) {
  return (
    <TableRow
      className="cursor-pointer transition-colors hover:bg-lucathi-mist/30"
      onClick={() => onSelect(row)}
    >
      <TableCell className="font-medium text-lucathi-navy">
        <div>{row.description}</div>
        <span className="text-[11px] text-lucathi-gray">
          {row.isRental ? "Com locação ativa" : "Sem locação"}
        </span>
      </TableCell>

      <TableCell className="text-xs text-lucathi-navy">
        {row.ownerName || "—"}
      </TableCell>

      <TableCell className="text-right tabular-nums">
        {formatBRL(row.marketValue) ?? "—"}
      </TableCell>

      <TableCell className="text-center">
        <PropertyTaxBadge recommendation={row.recommendation} />
      </TableCell>

      <TableCell className="text-right tabular-nums">
        {row.isRental ? formatBRL(row.rentValue) ?? "—" : "—"}
      </TableCell>

      <TableCell className="text-right tabular-nums">
        {formatBRL(row.integralizationCost) ?? "—"}
      </TableCell>

      <TableCell className="text-right tabular-nums">
        {row.isRental ? (
          <span
            className={
              row.annualRentalSaving > 0
                ? "font-semibold text-status-success-text"
                : "text-status-warning-text"
            }
          >
            {formatBRL(row.annualRentalSaving) ?? "—"}
          </span>
        ) : (
          "—"
        )}
      </TableCell>

      <TableCell className="text-center">
        <PaybackBadge years={row.paybackYears} isRental={row.isRental} />
      </TableCell>

      <TableCell className="text-right" onClick={event => event.stopPropagation()}>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs text-lucathi-navy"
          onClick={() => onSelect(row)}
        >
          <FileText className="size-3.5" />
          Ver Ficha
        </Button>
      </TableCell>
    </TableRow>
  );
}
