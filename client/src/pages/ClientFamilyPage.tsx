import { ArrowLeft, FolderKanban } from "lucide-react";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { ClientFamilySections } from "./ClientFamilySections";

export { ClientFamilyIndex } from "./ClientFamilyIndex";

export default function ClientFamilyPage() {
  const [, params] = useRoute("/minha-familia/:familyId");
  const familyId = params?.familyId ?? "";
  const enabled = Boolean(familyId);

  const family = trpc.families.get.useQuery({ familyId }, { enabled });
  const timeline = trpc.families.timeline.useQuery({ familyId }, { enabled });

  if (!familyId || family.isLoading) {
    return <p className="text-sm text-lucathi-gray">Carregando sua família…</p>;
  }
  if (family.isError) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-card p-8 text-center text-sm text-destructive">
        {errorMessage(family.error)}
      </div>
    );
  }
  if (!family.data) {
    return (
      <div className="rounded-2xl border border-lucathi-line bg-card p-8 text-center text-sm text-lucathi-gray">
        Família não encontrada ou sem permissão de acesso.
      </div>
    );
  }

  const percent = timeline.data?.overallPercent;

  return (
    <section className="space-y-6">
      <Button asChild variant="ghost" className="-ml-3 text-lucathi-gray hover:text-lucathi-navy">
        <Link href="/dashboard">
          <ArrowLeft className="mr-2 size-4" /> Voltar ao início
        </Link>
      </Button>
      <header className="rounded-2xl bg-lucathi-deep p-7 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-subtitle text-xs font-semibold uppercase tracking-[0.16em] text-white/65">
              Acesso do titular · Consulta da família
            </p>
            <h1 className="mt-2 font-display text-4xl">{family.data.name}</h1>
          </div>
          {typeof percent === "number" ? (
            <div className="flex items-center gap-2 rounded-2xl bg-card/10 px-4 py-2.5 backdrop-blur-sm">
              <FolderKanban className="size-5 text-white/80" />
              <div className="text-xs">
                <p className="font-subtitle font-semibold uppercase tracking-wider text-white/60">Progresso do processo</p>
                <p className="font-medium text-white">{percent}% concluído</p>
              </div>
            </div>
          ) : null}
        </div>
      </header>
      <ClientFamilySections familyId={familyId} />
    </section>
  );
}
