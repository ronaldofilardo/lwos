import { Permission, userHasPermission } from "@shared/domain/permissions";
import { useAuth } from "@/_core/hooks/useAuth";
import { LeadCard, type LeadRecord } from "@/features/leads/LeadCard";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";

export default function Leads() {
  const { user } = useAuth();
  const canList = userHasPermission(user, Permission.LEAD_LIST);
  const canAccept = userHasPermission(user, Permission.LEAD_ACCEPT);
  const canReject = userHasPermission(user, Permission.LEAD_REJECT);
  const leadsQuery = trpc.leads.list.useQuery(undefined, { enabled: canList });

  if (user && !canList) {
    return <div className="p-8 text-center text-sm text-lucathi-gray">Área exclusiva do sócio responsável.</div>;
  }
  if (leadsQuery.isLoading) {
    return <div className="p-8 text-center text-lucathi-gray">Carregando interessados…</div>;
  }
  if (leadsQuery.isError) {
    return <div className="p-8 text-center text-status-danger-text">{errorMessage(leadsQuery.error)}</div>;
  }

  const leadRows = (leadsQuery.data ?? []) as LeadRecord[];
  const pending = leadRows.filter(lead => lead.status === "PENDENTE");
  const reviewed = leadRows.filter(lead => lead.status !== "PENDENTE");

  return (
    <section className="space-y-8">
      <header>
        <h1 className="font-display text-3xl text-lucathi-navy">Interessados</h1>
        <p className="mt-1 text-sm text-lucathi-gray">
          Cadastros recebidos pela tela pública de interesse. Contate o interessado fora do sistema antes de aceitar.
        </p>
      </header>
      <div className="rounded-2xl border border-lucathi-line bg-card p-6">
        <h2 className="font-display text-xl text-lucathi-navy">Pendentes ({pending.length})</h2>
        <div className="mt-4 space-y-4">
          {pending.length ? (
            pending.map(lead => (
              <LeadCard key={lead.id} lead={lead} canAccept={canAccept} canReject={canReject} />
            ))
          ) : (
            <p className="text-sm text-lucathi-gray">Nenhum interessado pendente.</p>
          )}
        </div>
      </div>
      {reviewed.length > 0 && (
        <div className="rounded-2xl border border-lucathi-line bg-card p-6">
          <h2 className="font-display text-xl text-lucathi-navy">Já analisados</h2>
          <div className="mt-4 space-y-3">
            {reviewed.map(lead => (
              <div key={lead.id} className="flex items-center justify-between rounded-xl border border-lucathi-line p-4">
                <div>
                  <p className="text-sm font-medium text-lucathi-navy">{lead.fullName}</p>
                  <p className="text-xs text-lucathi-gray">{lead.email}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${lead.status === "ACEITO" ? "bg-status-success-bg text-status-success-text" : "bg-status-danger-bg text-status-danger-text"}`}>
                  {lead.status === "ACEITO" ? "Aceito" : "Recusado"}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
