import { FileStack, BarChart3 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/_core/hooks/useAuth";
import { StatusBadge } from "@/components/lucathi/StatusBadge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import {
  certidaoStatusLabels,
  certidaoStatusValues,
} from "@/features/certidoes/types";
import { DocumentActions } from "./common/DocumentActions";
import { DocumentSummary } from "./common/DocumentSummary";
import { DocumentVersionHistory } from "./common/DocumentVersionHistory";
import { useDocumentActions } from "./hooks/useDocumentActions";
import { useDocuments } from "./hooks/useDocuments";
import {
  buildDocumentSections,
  groupDocumentsByMember,
  isResolvedStatus,
} from "./groupDocuments";
import { canEdit, canReview } from "@shared/domain/permissions";
import { requiresReferenceDate } from "@shared/domain/balance-documents";
import { formatDateOnlyBR } from "@shared/validation/datas";
import { DocumentFilters } from "./common/DocumentFilters";
import { DocumentSection } from "./common/DocumentSection";
import { DocumentItem } from "./common/DocumentItem";
import { ReviewModal } from "./common/ReviewModal";

export function DocumentPanel({ familyId }: { familyId: string }) {
  const { documents, loading } = useDocuments(familyId);
  const { user } = useAuth();
  const actions = useDocumentActions(familyId);
  const canReviewFlag = canReview(user?.role);
  const canEditFlag = canEdit(user?.role);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewModalReason, setReviewModalReason] = useState("");
  const [syncing, setSyncing] = useState(false);
  const [sameAddressState, setSameAddressState] = useState<Record<string, boolean>>({});
  const [selectedMember, setSelectedMember] = useState<{ type: "PESSOA" | "SOCIEDADE"; id: string } | null>(null);
  const [viewType, setViewType] = useState<"DOCUMENTOS" | "CERTIDOES">("DOCUMENTOS");
  const [showSummary, setShowSummary] = useState(false);
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});

  const family = trpc.families.get.useQuery({ familyId }, { enabled: Boolean(familyId) });
  const people = trpc.people.list.useQuery({ familyId });
  const properties = trpc.properties.list.useQuery({ familyId });
  const companies = trpc.companies.list.useQuery({ familyId });
  const assets = trpc.assets.list.useQuery({ familyId });
  const certidoes = trpc.certidoes.list.useQuery({ familyId });
  const utils = trpc.useUtils();

  const updateCertidao = trpc.certidoes.updateStatus.useMutation({
    onSuccess: () => {
      utils.certidoes.list.invalidate({ familyId });
      utils.documents.list.invalidate({ familyId });
      toast.success("Situação da certidão atualizada.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const generate = trpc.documents.generateRequirements.useMutation({
    onSuccess: result => {
      utils.documents.list.invalidate({ familyId });
      toast.success(
        result.created > 0 || result.removed > 0
          ? `${result.created} requisito(s) criado(s) · ${result.removed} pendência(s) obsoleta(s) removida(s).`
          : "Matriz documental já está em dia."
      );
    },
    onError: error => toast.error(errorMessage(error)),
    onSettled: () => setSyncing(false),
  });

  const certidaoByDocumentId = new Map(
    (certidoes.data ?? [])
      .filter(row => row.documentId)
      .map(row => [row.documentId as string, row])
  );
  const matrixDocuments = (documents ?? []).map(doc => {
    if (doc.entityType !== "CERTIDAO") return doc;
    const certidao = certidaoByDocumentId.get(doc.id);
    if (!certidao) return doc;
    return {
      ...doc,
      entityType: certidao.scope,
      entityId: certidao.subjectId,
      isCertidao: true,
    };
  });

  const groups = groupDocumentsByMember(matrixDocuments, {
    familyName: family.data?.name ?? null,
    people: people.data ?? [],
    properties: (properties.data ?? []).map(p => ({ id: p.id, description: p.description })),
    companies: (companies.data ?? []).map(c => ({ id: c.id, legalName: c.legalName })),
    assets: (assets.data ?? []).map(a => ({ id: a.id, description: a.description })),
  });

  const memberGroups = selectedMember
    ? groups.filter(g => g.entityType === selectedMember.type && g.entityId === selectedMember.id)
    : groups;
  const viewGroups = memberGroups.filter(
    g => (viewType === "DOCUMENTOS" ? g.kind === "DOCUMENTO" : g.kind === "CERTIDAO")
  );
  const sections = buildDocumentSections(viewGroups);

  const toggleSection = (key: string) => setOpenSections(prev => ({ ...prev, [key]: !prev[key] }));
  const toggleGroup = (key: string) => setOpenGroups(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <section className="rounded-2xl border border-lucathi-line bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
            <FileStack className="size-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl text-lucathi-navy">Documentos e Certidões</h2>
          </div>
        </div>
        <DocumentFilters
          viewType={viewType}
          setViewType={setViewType}
          selectedMember={selectedMember}
          setSelectedMember={setSelectedMember}
          showSummary={showSummary}
          setShowSummary={setShowSummary}
          people={people.data ?? []}
          companies={companies.data ?? []}
          canEditFlag={canEditFlag}
          syncing={syncing}
          setSyncing={setSyncing}
          generate={generate}
          familyId={familyId}
          viewGroups={viewGroups}
          isResolvedStatus={isResolvedStatus}
        />
      </div>

      {showSummary ? (
        <div className="mt-4">
          <DocumentSummary
            documents={matrixDocuments.filter(doc => !("isCertidao" in doc))}
            certidoes={certidoes.data ?? []}
          />
        </div>
      ) : null}

      <div className="mt-5 space-y-5">
        {loading ? <p className="text-sm text-lucathi-gray">Carregando documentos…</p> : null}
        {!loading && !matrixDocuments.length ? (
          <p className="text-sm text-lucathi-gray">
            Cadastre uma pessoa, imóvel, sociedade ou ativo — ou clique em
            "Gerar requisitos" — para montar as seções da matriz documental.
          </p>
        ) : null}

        {sections.map(section => {
          const sectionOpen = Boolean(openSections[section.key]);
          return (
            <DocumentSection
              key={section.key}
              section={section}
              isOpen={sectionOpen}
              onToggle={() => toggleSection(section.key)}
              groups={section.groups}
              onGroupToggle={toggleGroup}
              openGroups={openGroups}
            />
          );
        })}
      </div>

      <ReviewModal
        isOpen={showReviewModal}
        onClose={() => { setShowReviewModal(false); setReviewModalReason(""); }}
        reason={reviewModalReason}
        setReason={setReviewModalReason}
        onSubmit={() => toast.success("Solicitação enviada ao titular")}
      />
    </section>
  );
}