import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useLocation, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { isClient } from "@shared/domain/permissions";
import { useProjectAlerts } from "@/features/alerts/useProjectAlerts";
import { WorkspaceHeader } from "./workspace/WorkspaceHeader";
import { WorkspaceTabsNav } from "./workspace/WorkspaceTabsNav";
import { ConcludeProjectModal } from "./workspace/ConcludeProjectModal";
import { buildWorkspaceTabs } from "./workspaceTabBuilders";

export function FamilyWorkspacePage() {
  const [, params] = useRoute("/familias/:familyId");
  const familyId = params?.familyId ?? "";
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const isClientFlag = isClient(user?.role);

  useEffect(() => {
    if (isClientFlag && familyId) navigate(`/minha-familia/${familyId}`);
  }, [isClientFlag, familyId, navigate]);

  const family = trpc.families.get.useQuery({ familyId }, { enabled: Boolean(familyId) });
  const { counts, blockers, redCertidoes } = useProjectAlerts(familyId);
  const [concludeOpen, setConcludeOpen] = useState(false);

  if (!user || isClientFlag) return <p className="text-sm text-lucathi-gray">Abrindo sua família…</p>;
  if (family.isLoading) return <p className="text-sm text-lucathi-gray">Carregando caso familiar…</p>;
  if (!family.data) return <p className="text-sm text-lucathi-gray">Família não encontrada ou sem permissão de acesso.</p>;

  return (
    <section className="space-y-6">
      <Button asChild variant="ghost" className="-ml-3 text-lucathi-gray hover:text-lucathi-navy">
        <Link href="/familias"><ArrowLeft className="mr-2 size-4" /> Voltar para Projetos</Link>
      </Button>
      <WorkspaceHeader
        familyId={familyId} familyName={family.data.name}
        objectives={family.data.objectives ?? []} status={family.data.status ?? "ATIVO"}
        counts={counts} onConclude={() => setConcludeOpen(true)} concludeOpen={concludeOpen}
      />
      <ConcludeProjectModal
        familyId={familyId} blockers={blockers} redCertidoes={redCertidoes}
        open={concludeOpen} onOpenChange={setConcludeOpen}
      />
      <WorkspaceTabsNav tabs={buildWorkspaceTabs(familyId)} />
    </section>
  );
}
