import { useMemo } from "react";
import { FileStack } from "lucide-react";
import { isResolvedDocumentStatus } from "@shared/domain/document-status";

interface StatsHeaderProps {
  documents: {
    id: string;
    entityType: string;
    entityId: string;
    category: string;
    status: string;
  }[];
}

export function StatsHeader({ documents }: StatsHeaderProps) {
  const stats = useMemo(() => {
    const docs = documents ?? [];
    let resolved = 0;
    let rejected = 0;
    let pending = 0;
    for (const d of docs) {
      if (isResolvedDocumentStatus(d.status)) resolved++;
      else if (d.status === "REJEITADO") rejected++;
      else pending++;
    }
    return { total: docs.length, resolved, rejected, pending };
  }, [documents]);

  return (
    <div className="flex flex-wrap gap-2">
      <div className="rounded-xl bg-lucathi-mist px-3 py-2 text-center">
        <p className="text-lg font-semibold text-lucathi-navy">{stats.resolved}/{stats.total}</p>
        <p className="text-[10px] uppercase tracking-wider text-lucathi-gray">resolvidos</p>
      </div>
      <div className="rounded-xl bg-lucathi-navy/10 px-3 py-2 text-center">
        <p className="text-lg font-semibold text-lucathi-navy">{stats.pending}</p>
        <p className="text-[10px] uppercase tracking-wider text-lucathi-gray">pendentes</p>
      </div>
      <div className="rounded-xl bg-status-danger-bg px-3 py-2 text-center">
        <p className="text-lg font-semibold text-status-danger-text">{stats.rejected}</p>
        <p className="text-[10px] uppercase tracking-wider text-status-danger-text/80 font-subtitle">rejeitados</p>
      </div>
    </div>
  );
}