import { useEffect, useMemo, useState } from "react";
import { FileStack, User, Home, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { trpc } from "@/lib/trpc";
import { isResolvedDocumentStatus } from "@shared/domain/document-status";
import { DocRowItem } from "./DocRowItem";
import { StatsHeader } from "./StatsHeader";
import { EntitySelectors } from "./EntitySelectors";

type DocRow = {
  id: string;
  entityType: string;
  entityId: string;
  category: string;
  status: string;
  rejectionReason: string | null;
  dispensationReason: string | null;
};

type EntityPick = { type: "PESSOA" | "IMOVEL" | "SOCIEDADE"; id: string };
type ViewType = "DOCUMENTOS" | "CERTIDOES";
type TabType = "FAMILIARES" | "IMOVEIS" | "SOCIEDADES";

export function UnifiedRequirementsMap({ familyId }: { familyId: string }) {
  const documents = trpc.documents.list.useQuery({ familyId }, { enabled: Boolean(familyId) });
  const people = trpc.people.list.useQuery({ familyId });
  const properties = trpc.properties.list.useQuery({ familyId });
  const companies = trpc.companies.list.useQuery({ familyId });
  const certidoes = trpc.certidoes.list.useQuery({ familyId }, { enabled: Boolean(familyId) });

  const [tab, setTab] = useState<TabType>("FAMILIARES");
  const [selectedEntity, setSelectedEntity] = useState<EntityPick | null>(null);
  const [viewType, setViewType] = useState<ViewType>("DOCUMENTOS");

  // Reseta a entidade selecionada ao mudar de categoria (tab), pois uma
  // entidade de "Familiares" não é válida para "Imóveis" e vice-versa.
  useEffect(() => {
    setSelectedEntity(null);
    setViewType("DOCUMENTOS");
  }, [tab]);

  const certidaoOwner = useMemo(() => {
    const ownerByDocId = new Map<string, string>();
    const subjectByDocId = new Map<string, string>();
    for (const row of certidoes.data ?? []) {
      if (row.documentId && row.subjectName) ownerByDocId.set(row.documentId, row.subjectName);
      if (row.documentId && row.subjectId) subjectByDocId.set(row.documentId, row.subjectId);
    }
    return { ownerByDocId, subjectByDocId };
  }, [certidoes.data]);

  const personName = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of people.data ?? []) map.set(p.id, p.fullName);
    return map;
  }, [people.data]);

  const propertyName = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of properties.data ?? []) map.set(p.id, p.description);
    return map;
  }, [properties.data]);

  const companyName = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of companies.data ?? []) map.set(c.id, c.legalName);
    return map;
  }, [companies.data]);

  const allDocs = useMemo(() => documents.data ?? [], [documents.data]);

  const docsForEntity = useMemo(() => {
    if (!selectedEntity) return [];
    const isCertidaoView = viewType === "CERTIDOES";
    return allDocs.filter(d => {
      if (d.entityType !== selectedEntity.type && d.entityType !== "CERTIDAO") return false;
      if (d.entityType === selectedEntity.type) return d.entityId === selectedEntity.id;
      if (d.entityType === "CERTIDAO" && isCertidaoView) {
        return certidaoOwner.subjectByDocId.get(d.id) === selectedEntity.id;
      }
      return false;
    });
  }, [allDocs, selectedEntity, viewType, certidaoOwner.subjectByDocId]);

  const entityLabel = useMemo(() => {
    if (!selectedEntity) return "Selecione uma entidade";
    if (selectedEntity.type === "PESSOA") return personName.get(selectedEntity.id) ?? "Pessoa";
    if (selectedEntity.type === "IMOVEL") return propertyName.get(selectedEntity.id) ?? "Imóvel";
    if (selectedEntity.type === "SOCIEDADE") return companyName.get(selectedEntity.id) ?? "Sociedade";
    return "";
  }, [selectedEntity, personName, propertyName, companyName]);

  if (documents.isLoading) {
    return (
      <div className="rounded-2xl border border-lucathi-line bg-card p-6">
        <p className="text-sm text-lucathi-gray">Carregando mapa de requisitos…</p>
      </div>
    );
  }

  return (
    <section className="space-y-4 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-lucathi-gray">
            <FileStack className="mr-1 inline size-3.5" /> Mapa visual de requisitos
          </p>
        </div>
        <StatsHeader documents={documents.data ?? []} />
      </header>

      <EntitySelectors
        tab={tab}
        setTab={setTab}
        viewType={viewType}
        setViewType={setViewType}
        selectedEntity={selectedEntity}
        setSelectedEntity={setSelectedEntity}
        people={people.data ?? []}
        properties={properties.data ?? []}
        companies={companies.data ?? []}
        personName={personName}
        propertyName={propertyName}
        companyName={companyName}
      />

      {!selectedEntity ? (
        <div className="rounded-lg border border-dashed border-lucathi-line px-6 py-8 text-center text-lucathi-gray">
          <p>Selecione uma entidade para ver seus requisitos.</p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-lucathi-navy">{entityLabel}</p>
            {tab !== "IMOVEIS" && (
              <span className="rounded-full bg-lucathi-mist px-2 py-0.5 text-[10px] font-semibold text-lucathi-gray uppercase tracking-wide">
                {viewType}
              </span>
            )}
          </div>
          {docsForEntity.length === 0 ? (
            <p className="rounded-lg border border-dashed border-lucathi-line px-3 py-2 text-xs text-lucathi-gray">
              Nenhum requisito desta entidade foi gerado ainda.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {docsForEntity.map(doc => {
                const isCertidao = doc.entityType === "CERTIDAO";
                const name =
                  isCertidao ? certidaoOwner.ownerByDocId.get(doc.id) :
                  selectedEntity.type === "PESSOA" ? personName.get(doc.entityId) :
                  selectedEntity.type === "IMOVEL" ? propertyName.get(doc.entityId) :
                  companyName.get(doc.entityId);
                return (
                  <DocRowItem key={doc.id} doc={doc} personName={name} />
                );
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}