import { useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";

export function ClientFamilyIndex() {
  const [, navigate] = useLocation();
  const families = trpc.families.list.useQuery();
  const familyList = families.data ?? [];

  useEffect(() => {
    if (familyList.length === 1) navigate(`/minha-familia/${familyList[0].id}`);
  }, [familyList, navigate]);

  if (families.isLoading) {
    return <p className="text-sm text-lucathi-gray">Carregando sua família…</p>;
  }
  if (families.isError) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-card p-8 text-center text-sm text-destructive">
        {errorMessage(families.error)}
      </div>
    );
  }
  if (familyList.length === 0) {
    return (
      <div className="rounded-2xl border border-lucathi-line bg-card p-8 text-center text-sm text-lucathi-gray">
        Você ainda não tem nenhuma família vinculada ao seu acesso. Fale com seu consultor Lucathi.
      </div>
    );
  }
  if (familyList.length === 1) {
    return <p className="text-sm text-lucathi-gray">Abrindo sua família…</p>;
  }

  return (
    <section className="space-y-6">
      <header>
        <h1 className="font-display text-3xl text-lucathi-navy">Suas famílias</h1>
        <p className="mt-1 text-sm text-lucathi-gray">Selecione o caso familiar que deseja acompanhar.</p>
      </header>
      <div className="space-y-3">
        {familyList.map(family => (
          <div key={family.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-lucathi-line bg-card p-5">
            <p className="text-sm font-medium text-lucathi-navy">{family.name}</p>
            <Button size="sm" variant="outline" onClick={() => navigate(`/minha-familia/${family.id}`)}>
              Abrir
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
