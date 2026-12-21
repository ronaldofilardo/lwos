import { useMemo } from "react";
import { CircleAlert, TriangleAlert } from "lucide-react";
import { trpc } from "@/lib/trpc";

interface AlertEntry {
  id: string;
  level: "vermelho" | "amarelo";
  message: string;
  action: string;
}

export function ProjectAlertsList({ familyId }: { familyId: string }) {
  const alerts = trpc.alerts.list.useQuery({ familyId }, { enabled: Boolean(familyId) });
  const alertEntries = useMemo(() => {
    const red = (alerts.data?.vermelhos ?? []).map(alert => ({
      id: `vermelho-${alert.id}`, level: "vermelho" as const, message: alert.message, action: alert.action,
    }));
    const yellow = (alerts.data?.amarelos ?? []).map(alert => ({
      id: `amarelo-${alert.id}`, level: "amarelo" as const, message: alert.message, action: alert.action,
    }));
    return [...red, ...yellow] satisfies AlertEntry[];
  }, [alerts.data]);

  if (alerts.isLoading) {
    return (
      <section className="rounded-2xl border border-lucathi-line bg-lucathi-mist/40 p-6">
        <p className="font-subtitle text-xs font-semibold uppercase tracking-[0.14em] text-lucathi-gray">Alertas do Projeto</p>
        <p className="mt-3 text-sm text-lucathi-gray">Verificando…</p>
      </section>
    );
  }
  if (alertEntries.length === 0) {
    return (
      <section className="rounded-2xl border border-status-success-border bg-status-success-bg p-6 shadow-sm">
        <p className="font-subtitle text-xs font-semibold uppercase tracking-[0.14em] text-status-success-text">Alertas do Projeto</p>
        <p className="mt-2 text-sm text-status-success-text">Nenhum alerta aberto — projeto em ordem.</p>
      </section>
    );
  }

  const redCount = alertEntries.filter(entry => entry.level === "vermelho").length;
  const yellowCount = alertEntries.filter(entry => entry.level === "amarelo").length;

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="font-subtitle text-xs font-semibold uppercase tracking-[0.14em] text-lucathi-gray">Alertas do Projeto</p>
        <div className="flex gap-2 text-xs font-semibold">
          {redCount > 0 && (
            <span className="flex items-center gap-1 rounded-lg bg-status-danger-bg px-2 py-1 text-status-danger-text">
              <CircleAlert className="size-3.5" /> {redCount} vermelho(s)
            </span>
          )}
          {yellowCount > 0 && (
            <span className="flex items-center gap-1 rounded-lg bg-status-warning-bg px-2 py-1 text-status-warning-text">
              <TriangleAlert className="size-3.5" /> {yellowCount} amarelo(s)
            </span>
          )}
        </div>
      </div>
      <ul className="mt-4 space-y-3">
        {alertEntries.map(entry => {
          const isRed = entry.level === "vermelho";
          const tone = isRed ? "border-status-danger-border bg-status-danger-bg" : "border-status-warning-border bg-status-warning-bg";
          const textTone = isRed ? "text-status-danger-text" : "text-status-warning-text";
          return (
            <li key={entry.id} className={`flex items-start gap-3 rounded-xl border p-4 ${tone}`}>
              <span className="mt-0.5 shrink-0">
                {isRed ? <CircleAlert className={`size-4 ${textTone}`} /> : <TriangleAlert className={`size-4 ${textTone}`} />}
              </span>
              <div>
                <p className={`text-sm font-medium ${textTone}`}>{entry.message}</p>
                <p className={`mt-0.5 text-xs ${textTone}`}>→ {entry.action}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
