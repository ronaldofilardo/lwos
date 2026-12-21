import { FileStack } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { canEdit } from "@shared/domain/permissions";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { buildDocumentPanelView } from "./buildDocumentPanelView";
import { DocumentFilters } from "./common/DocumentFilters";
import { DocumentSection } from "./common/DocumentSection";
import { DocumentSummary } from "./common/DocumentSummary";
import { isResolvedStatus } from "./groupDocuments";
import { useDocuments } from "./hooks/useDocuments";

export function DocumentPanel({ familyId }: { familyId: string }) {
  const { documents, loading } = useDocuments(familyId);
  const { user } = useAuth();
  const [syncing, setSyncing] = useState(false);
  const [selectedMember, setSelectedMember] = useState<{ type: "PESSOA" | "SOCIEDADE"; id: string } | null>(null);
  const [viewType, setViewType] = useState<"DOCUMENTOS" | "CERTIDOES">("DOCUMENTOS");
  const [showSummary, setShowSummary] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const familyQuery = trpc.families.get.useQuery({ familyId }, { enabled: Boolean(familyId) });
  const peopleQuery = trpc.people.list.useQuery({ familyId });
  const propertiesQuery = trpc.properties.list.useQuery({ familyId });
  const companiesQuery = trpc.companies.list.useQuery({ familyId });
  const assetsQuery = trpc.assets.list.useQuery({ familyId });
  const certidoesQuery = trpc.certidoes.list.useQuery({ familyId });
  const trpcUtils = trpc.useUtils();

  const generate = trpc.documents.generateRequirements.useMutation({
    onSuccess: result => {
      trpcUtils.documents.list.invalidate({ familyId });
      const changed = result.created > 0 || result.removed > 0;
      toast.success(
        changed
          ? `${result.created} requisito(s) criado(s) · ${result.removed} pendência(s) obsoleta(s) removida(s).`
          : "Matriz documental já está em dia."
      );
    },
    onError: error => toast.error(errorMessage(error)),
    onSettled: () => setSyncing(false),
  });

  const { matrixDocuments, viewGroups, sections } = buildDocumentPanelView({
    documents, certidoes: certidoesQuery.data, familyName: familyQuery.data?.name,
    people: peopleQuery.data, properties: propertiesQuery.data,
    companies: companiesQuery.data, assets: assetsQuery.data, selectedMember, viewType,
  });

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
            <FileStack className="size-5" />
          </div>
          <h2 className="font-display text-2xl text-lucathi-navy">Documentos e Certidões</h2>
        </div>
        <DocumentFilters
          viewType={viewType} setViewType={setViewType} selectedMember={selectedMember}
          setSelectedMember={setSelectedMember} showSummary={showSummary} setShowSummary={setShowSummary}
          people={peopleQuery.data ?? []} companies={companiesQuery.data ?? []} canEditFlag={canEdit(user?.role)}
          syncing={syncing} setSyncing={setSyncing} generate={generate} familyId={familyId}
          viewGroups={viewGroups} isResolvedStatus={isResolvedStatus}
        />
      </div>
      {showSummary && (
        <div className="mt-4">
          <DocumentSummary documents={matrixDocuments.filter(doc => !("isCertidao" in doc))} certidoes={certidoesQuery.data ?? []} />
        </div>
      )}
      <div className="mt-5 space-y-5">
        {loading && <p className="text-sm text-lucathi-gray">Carregando documentos…</p>}
        {!loading && !matrixDocuments.length && (
          <p className="text-sm text-lucathi-gray">Cadastre uma pessoa, imóvel, sociedade ou ativo — ou clique em &ldquo;Gerar requisitos&rdquo;.</p>
        )}
        {sections.map(section => (
          <DocumentSection
            key={section.key} section={section} isOpen={Boolean(openSections[section.key])}
            onToggle={() => setOpenSections(prev => ({ ...prev, [section.key]: !prev[section.key] }))}
            groups={section.groups} openGroups={openGroups}
            onGroupToggle={key => setOpenGroups(prev => ({ ...prev, [key]: !prev[key] }))}
          />
        ))}
      </div>
    </section>
  );
}
