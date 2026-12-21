import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PeoplePanel } from "@/features/people/PeoplePanel";
import { DocumentPanel } from "@/features/documents/DocumentPanel";
import { CalculationsTab } from "@/features/calculations/CalculationsTab";
import { LwrPanel } from "@/features/reports/LwrPanel";
import { FinancialProposalPanel } from "@/features/proposals/FinancialProposalPanel";
import { PortalPanel } from "@/features/portal/PortalPanel";
import { AuditPanel } from "@/features/audit/AuditPanel";
import { ProjectHealthDashboard } from "./dashboard/ProjectHealthDashboard";
import { PatrimonyTabContent } from "./workspace/PatrimonyTabContent";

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
        <TabsContent value="patrimonio" className="space-y-4"><PatrimonyTabContent familyId={familyId} /></TabsContent>
      </Tabs>
    </div>
  );
}

export function buildWorkspaceTabs(familyId: string) {
  return [
    { value: "due-diligence" as const, content: <DueDiligenceTab familyId={familyId} /> },
    { value: "documentos" as const, content: <DocumentPanel familyId={familyId} /> },
    { value: "calculos" as const, content: <CalculationsTab familyId={familyId} /> },
    {
      value: "lwr-proposta" as const,
      content: (
        <div className="space-y-6 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm">
          <div className="grid gap-6 xl:grid-cols-2"><LwrPanel familyId={familyId} /><FinancialProposalPanel familyId={familyId} /></div>
        </div>
      ),
    },
    {
      value: "portal-auditoria" as const,
      content: (
        <div className="space-y-6 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm">
          <div className="grid gap-6 xl:grid-cols-2"><PortalPanel familyId={familyId} /><AuditPanel familyId={familyId} /></div>
        </div>
      ),
    },
    {
      value: "visao-unificada" as const,
      content: (
        <div className="space-y-6 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm">
          <ProjectHealthDashboard familyId={familyId} />
        </div>
      ),
    },
  ];
}
