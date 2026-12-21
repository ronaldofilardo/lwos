import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { MetricCard } from "@/components/lucathi/MetricCard";
import { FamilyTable } from "@/features/families/common/FamilyTable";
import { formatBRL } from "@/features/properties/propertyCardView";
import { trpc } from "@/lib/trpc";
import { canManage, isClient } from "@shared/domain/permissions";
import { HomeHero } from "./HomeHero";

export default function Home() {
  const { user, loading } = useAuth();
  const [, navigate] = useLocation();
  const isClientFlag = isClient(user?.role);
  const isOperations = canManage(user?.role);
  const enabled = !loading && !isClientFlag && isOperations;

  useEffect(() => {
    if (!loading && isClientFlag) navigate("/dashboard");
  }, [loading, isClientFlag, navigate]);

  const families = trpc.families.list.useQuery(undefined, { enabled });
  const wealth = trpc.families.getManagedWealth.useQuery(undefined, { enabled });

  if (loading || isClientFlag) return null;

  const projects = families.data ?? [];
  const activeProjects = projects.filter(project => project.status === "ATIVO").length;
  const projectsValue = families.isLoading ? "—" : String(activeProjects).padStart(2, "0");
  const wealthValue = wealth.isLoading ? "—" : (formatBRL(wealth.data?.total ?? 0) ?? "—");

  return (
    <section className="space-y-8">
      <HomeHero isOperations={isOperations} />
      {isOperations ? (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            <MetricCard label="Projetos" value={projectsValue} detail="Projetos patrimoniais ativos" />
            <MetricCard label="Patrimônio sob Gestão" value={wealthValue} detail="Imóveis, sociedades e demais ativos" />
          </div>
          <section className="rounded-2xl border border-lucathi-line bg-card p-6">
            <header className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl text-lucathi-navy">Projetos</h2>
                <p className="text-sm text-lucathi-gray">Acesso rápido à área de trabalho de cada projeto.</p>
              </div>
              <Link href="/familias" className="shrink-0 text-sm font-semibold text-lucathi-navy underline-offset-4 hover:underline">
                Ver todos
              </Link>
            </header>
            <div className="mt-5">
              {families.isLoading ? (
                <p className="text-sm text-lucathi-gray">Carregando projetos…</p>
              ) : (
                <FamilyTable families={projects} emptyHint="Crie o primeiro projeto para iniciar o fluxo de diligência." />
              )}
            </div>
          </section>
        </>
      ) : null}
    </section>
  );
}
