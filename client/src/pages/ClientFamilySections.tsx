import { UsersRound } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CertidaoPanel } from "@/features/certidoes/CertidaoPanel";
import { DocumentPanel } from "@/features/documents/DocumentPanel";
import { ProcessTimeline } from "@/features/families/common/ProcessTimeline";
import { UnifiedRequirementsMap } from "@/features/families/common/UnifiedRequirementsMap";
import { ClientPatrimonio } from "@/features/families/client/ClientPatrimonio";

const TAB_TRIGGER_CLASS =
  "rounded-lg px-4 py-2 text-xs font-semibold gap-2 data-[state=active]:bg-card data-[state=active]:text-lucathi-navy data-[state=active]:shadow-sm";

export function ClientFamilySections({ familyId }: { familyId: string }) {
  return (
    <Tabs defaultValue="documentos" className="space-y-6">
      <TabsList className="flex h-auto flex-wrap gap-1 rounded-xl border border-lucathi-line/60 bg-lucathi-mist/80 p-1">
        <TabsTrigger value="documentos" className={TAB_TRIGGER_CLASS}>
          Meus documentos
        </TabsTrigger>
        <TabsTrigger value="acompanhamento" className={TAB_TRIGGER_CLASS}>
          Acompanhamento
        </TabsTrigger>
        <TabsTrigger value="certidoes" className={TAB_TRIGGER_CLASS}>
          Certidões &amp; CNDs
        </TabsTrigger>
        <TabsTrigger value="patrimonio" className={TAB_TRIGGER_CLASS}>
          <UsersRound className="size-4" /> Patrimônio
        </TabsTrigger>
      </TabsList>

      <TabsContent value="documentos" className="space-y-6">
        <DocumentPanel familyId={familyId} />
      </TabsContent>
      <TabsContent value="acompanhamento" className="space-y-6">
        <UnifiedRequirementsMap familyId={familyId} />
        <ProcessTimeline familyId={familyId} />
      </TabsContent>
      <TabsContent value="certidoes" className="space-y-6">
        <CertidaoPanel familyId={familyId} readOnly />
      </TabsContent>
      <TabsContent value="patrimonio" className="space-y-6">
        <ClientPatrimonio familyId={familyId} />
      </TabsContent>
    </Tabs>
  );
}
