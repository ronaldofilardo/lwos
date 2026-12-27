import { useLocation } from "wouter";
import {
  Calculator,
  ClipboardCheck,
  FileStack,
  Layers,
  Presentation,
  ShieldCheck,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const TABS = [
  { value: "due-diligence", label: "Due Diligence", icon: ClipboardCheck },
  { value: "documentos", label: "Documentos e Certidões", icon: FileStack },
  { value: "calculos", label: "Cálculos", icon: Calculator },
  { value: "lwr-proposta", label: "LWR & Proposta Financeira", icon: Presentation },
  { value: "portal-auditoria", label: "Portal & Governança", icon: ShieldCheck },
  { value: "visao-unificada", label: "Visão Unificada Completa", icon: Layers },
] as const;

interface TabContent {
  value: (typeof TABS)[number]["value"];
  content: React.ReactNode;
}

interface Props {
  tabs: TabContent[];
}

export function WorkspaceTabsNav({ tabs }: Props) {
  const [pathname] = useLocation();
  const activeByPath = TABS.find(tab => pathname.endsWith(`/${tab.value}`));
  const defaultValue = activeByPath?.value ?? TABS[0].value;
  return (
    <Tabs defaultValue={defaultValue} className="space-y-6">
      <TabsList
        className="flex h-auto gap-1 overflow-x-auto whitespace-nowrap rounded-xl border border-lucathi-line/60 bg-lucathi-mist/80 p-1"
      >
        {TABS.map(tab => (
          <TabsTrigger
            key={tab.value}
            value={tab.value}
            className="gap-2 rounded-lg px-4 py-2 text-xs font-semibold text-lucathi-gray hover:bg-lucathi-mist/50 data-[state=active]:bg-card data-[state=active]:text-lucathi-navy data-[state=active]:shadow-sm"
          >
            <tab.icon className="size-4" aria-hidden="true" /> {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(tab => (
        <TabsContent key={tab.value} value={tab.value} className="space-y-6">
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
