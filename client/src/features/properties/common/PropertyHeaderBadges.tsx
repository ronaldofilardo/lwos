import { KeyRound, Scale } from "lucide-react";

export function PropertyHeaderBadges({
  description, matriculaPending, hasUsufruto, hasNuaPropriedade,
}: {
  description: string; matriculaPending: boolean; hasUsufruto: boolean; hasNuaPropriedade: boolean;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <p className="text-sm font-semibold text-lucathi-navy">{description}</p>
      {matriculaPending ? (
        <span className="inline-flex items-center rounded-full border border-status-warning-text/40 bg-status-warning-bg px-2 py-0.5 text-xs font-semibold text-status-warning-text">
          Pendente
        </span>
      ) : (
        <span className="inline-flex items-center rounded-full border border-status-success-text/40 bg-status-success-bg px-2 py-0.5 text-xs font-semibold text-status-success-text">
          Recebido
        </span>
      )}
      {hasUsufruto ? (
        <span className="inline-flex items-center gap-1 rounded-full border border-lucathi-line bg-lucathi-mist px-2 py-0.5 text-xs font-semibold text-lucathi-gray">
          <Scale className="size-3" aria-hidden="true" /> Usufruto Declarado
        </span>
      ) : null}
      {hasNuaPropriedade ? (
        <span className="inline-flex items-center gap-1 rounded-full border border-lucathi-line bg-lucathi-mist px-2 py-0.5 text-xs font-semibold text-lucathi-navy">
          <KeyRound className="size-3" aria-hidden="true" /> Nua-Propriedade
        </span>
      ) : null}
    </div>
  );
}
