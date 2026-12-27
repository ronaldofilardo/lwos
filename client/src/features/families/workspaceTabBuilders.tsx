import { Suspense, lazy } from "react";
import { TabSkeleton } from "@/components/lucathi/skeletons/RouteSkeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PeoplePanel } from "@/features/people/PeoplePanel";

const PatrimonyTabContent = lazy(() =>
  import("./workspace/PatrimonyTabContent").then(mod => ({ default: mod.PatrimonyTabContent }))
);
const DocumentPanel = lazy(() =>
  import("@/features/documents/DocumentPanel").then(mod => ({ default: mod.DocumentPanel }))
);
const CalculationsTab = lazy(() =>
  import("@/features/calculations/CalculationsTab").then(mod => ({ default: mod.CalculationsTab }))
);
const LwrPanel = lazy(() =>
  import("@/features/reports/LwrPanel").then(mod => ({ default: mod.LwrPanel }))
);
const FinancialProposalPanel = lazy(() =>
  import("@/features/proposals/FinancialProposalPanel").then(mod => ({ default: mod.FinancialProposalPanel }))
);
const PortalPanel = lazy(() =>
  import("@/features/portal/PortalPanel").then(mod => ({ default: mod.PortalPanel }))
);
const AuditPanel = lazy(() =>
  import("@/features/audit/AuditPanel").then(mod => ({ default: mod.AuditPanel }))
);
const ProjectHealthDashboard = lazy(() =>
  import("./dashboard/ProjectHealthDashboard").then(mod => ({ default: mod.ProjectHealthDashboard }))
);

const TAB_CLASS = "rounded-lg px-5 py-2 text-xs font-semibold text-lucathi-gray hover:bg-lucathi-mist/50 data-[state=active]:bg-card data-[state=active]:text-lucathi-navy data-[state=active]:shadow-sm";

function DueDiligenceTab({ familyId }: { familyId: string }) {
  return (
    <div className="space-y-6 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm">
      <Tabs defaultValue="familia" className="space-y-4">
        <TabsList className="inline-flex h-auto gap-1 rounded-xl border border-lucathi-line/60 bg-lucathi-mist/80 p-1">
          <TabsTrigger value="familia" className={TAB_CLASS}>Família</TabsTrigger>
          <TabsTrigger value="patrimonio" className={TAB_CLASS}>Patrimônio</TabsTrigger>
        </TabsList>
        <TabsContent value="familia" className="space-y-4"><PeoplePanel familyId={familyId} /></TabsContent>
        <TabsContent value="patrimonio" className="space-y-4">
          <Suspense fallback={<TabSkeleton />}><PatrimonyTabContent familyId={familyId} /></Suspense>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export function buildWorkspaceTabs(familyId: string) {
  return [
    { value: "due-diligence" as const, content: <DueDiligenceTab familyId={familyId} /> },
    { value: "documentos" as const, content: <Suspense fallback={<TabSkeleton />}><DocumentPanel familyId={familyId} /></Suspense> },
    { value: "calculos" as const, content: <Suspense fallback={<TabSkeleton />}><CalculationsTab familyId={familyId} /></Suspense> },
    {
      value: "lwr-proposta" as const,
      content: (
        <div className="space-y-6 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm">
          <Suspense fallback={<TabSkeleton />}>
            <div className="grid gap-6 xl:grid-cols-2"><LwrPanel familyId={familyId} /><FinancialProposalPanel familyId={familyId} /></div>
          </Suspense>
        </div>
      ),
    },
    {
      value: "portal-auditoria" as const,
      content: (
        <div className="space-y-6 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm">
          <Suspense fallback={<TabSkeleton />}>
            <div className="grid gap-6 xl:grid-cols-2"><PortalPanel familyId={familyId} /><AuditPanel familyId={familyId} /></div>
          </Suspense>
        </div>
      ),
    },
    {
      value: "visao-unificada" as const,
      content: (
        <div className="space-y-6 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm">
          <Suspense fallback={<TabSkeleton />}><ProjectHealthDashboard familyId={familyId} /></Suspense>
        </div>
      ),
    },
  ];
}
