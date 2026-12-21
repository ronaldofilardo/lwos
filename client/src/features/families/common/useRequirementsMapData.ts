import { useEffect, useMemo, useState } from "react";
import { trpc } from "@/lib/trpc";

export type EntityPick = { type: "PESSOA" | "IMOVEL" | "SOCIEDADE"; id: string };
export type ViewType = "DOCUMENTOS" | "CERTIDOES";
export type TabType = "FAMILIARES" | "IMOVEIS" | "SOCIEDADES";

export function useRequirementsMapData(familyId: string) {
  const documents = trpc.documents.list.useQuery({ familyId }, { enabled: Boolean(familyId) });
  const people = trpc.people.list.useQuery({ familyId });
  const properties = trpc.properties.list.useQuery({ familyId });
  const companies = trpc.companies.list.useQuery({ familyId });
  const certidoes = trpc.certidoes.list.useQuery({ familyId }, { enabled: Boolean(familyId) });

  const [tab, setTab] = useState<TabType>("FAMILIARES");
  const [selectedEntity, setSelectedEntity] = useState<EntityPick | null>(null);
  const [viewType, setViewType] = useState<ViewType>("DOCUMENTOS");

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

  const personName = useMemo(() => new Map((people.data ?? []).map(person => [person.id, person.fullName])), [people.data]);
  const propertyName = useMemo(() => new Map((properties.data ?? []).map(property => [property.id, property.description])), [properties.data]);
  const companyName = useMemo(() => new Map((companies.data ?? []).map(company => [company.id, company.legalName])), [companies.data]);

  const docsForEntity = useMemo(() => {
    if (!selectedEntity) return [];
    const isCertidaoView = viewType === "CERTIDOES";
    return (documents.data ?? []).filter(doc => {
      if (doc.entityType === selectedEntity.type) return doc.entityId === selectedEntity.id;
      return doc.entityType === "CERTIDAO" && isCertidaoView && certidaoOwner.subjectByDocId.get(doc.id) === selectedEntity.id;
    });
  }, [documents.data, selectedEntity, viewType, certidaoOwner.subjectByDocId]);

  const entityLabel = useMemo(() => {
    if (!selectedEntity) return "Selecione uma entidade";
    if (selectedEntity.type === "PESSOA") return personName.get(selectedEntity.id) ?? "Pessoa";
    if (selectedEntity.type === "IMOVEL") return propertyName.get(selectedEntity.id) ?? "Imóvel";
    return companyName.get(selectedEntity.id) ?? "Sociedade";
  }, [selectedEntity, personName, propertyName, companyName]);

  return {
    documents, people: people.data ?? [], properties: properties.data ?? [], companies: companies.data ?? [],
    tab, setTab, selectedEntity, setSelectedEntity, viewType, setViewType,
    certidaoOwner, personName, propertyName, companyName, docsForEntity, entityLabel,
  };
}
