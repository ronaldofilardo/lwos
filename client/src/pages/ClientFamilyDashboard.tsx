import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { ClientFamilyOverview } from "./ClientFamilyOverview";

export default function ClientFamilyDashboard() {
  const families = trpc.families.list.useQuery();
  const [, navigate] = useLocation();
  const familyList = families.data ?? [];

  if (families.isLoading) {
    return <div className="p-8 text-center text-lucathi-gray">Carregando seus dados…</div>;
  }
  if (families.isError) {
    return <div className="p-8 text-center text-status-danger-text">Erro ao carregar seus dados</div>;
  }
  if (!familyList.length) {
    return (
      <div className="rounded-2xl border border-lucathi-line bg-card p-8 text-center text-sm text-lucathi-gray">
        Você ainda não tem nenhuma família vinculada ao seu acesso. Fale com seu consultor Lucathi.
      </div>
    );
  }
  if (familyList.length > 1) {
    return (
      <section className="space-y-8">
        <header>
          <h1 className="font-display text-3xl text-lucathi-navy">Suas famílias</h1>
          <p className="mt-1 text-sm text-lucathi-gray">Selecione o caso familiar que deseja acompanhar.</p>
        </header>
        <div className="space-y-3">
          {familyList.map(family => (
            <div key={family.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lucathi-line bg-card p-5">
              <p className="text-sm font-medium text-lucathi-navy">{family.name}</p>
              <Button size="sm" variant="outline" onClick={() => navigate(`/minha-familia/${family.id}`)}>Abrir</Button>
            </div>
          ))}
        </div>
      </section>
    );
  }
  return <ClientFamilyOverview family={familyList[0]} />;
}
