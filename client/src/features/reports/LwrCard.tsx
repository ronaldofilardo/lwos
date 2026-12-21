import { formatDateOnlyBR } from "@shared/validation/datas";
import { ExternalLink } from "lucide-react";

interface LwrCardProps {
  report: {
    id: string;
    version: number;
    baseDate: string;
    canvaUrl: string | null;
    proposedStructure: string;
  };
}

export function LwrCard({ report }: LwrCardProps) {
  return (
    <article className="rounded-xl bg-lucathi-mist/70 p-4 transition-all">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-lucathi-line/50 pb-2">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-lucathi-navy">
            LWR · Versão {report.version}
          </span>
          <span className="rounded-full bg-lucathi-navy/10 px-2.5 py-0.5 text-xs font-medium text-lucathi-navy">
            Data-base: {formatDateOnlyBR(report.baseDate)}
          </span>
        </div>
        {report.canvaUrl ? (
          <a
            href={report.canvaUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <ExternalLink className="size-3.5" /> Abrir no Canva
          </a>
        ) : null}
      </header>
      <div className="mt-3">
        <p className="font-subtitle text-xs font-semibold uppercase tracking-wider text-lucathi-gray">
          Diagnóstico e Estrutura Proposta
        </p>
        <p className="mt-1 whitespace-pre-wrap text-sm text-lucathi-navy">
          {report.proposedStructure}
        </p>
      </div>
    </article>
  );
}
