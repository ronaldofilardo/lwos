import { vinculoLabels } from "@/features/families/types";
import { isResolvedDocumentStatus } from "@shared/domain/document-status";
import {
  SECTION_META, type AssetLite, type CompanyLite, type DocumentEntityType,
  type DocumentGroup, type DocumentRow, type DocumentSection, type DocumentSectionKey,
  type PersonLite, type PropertyLite,
} from "./groupDocumentsTypes";

export type {
  AssetLite, CompanyLite, DocumentEntityType, DocumentGroup, DocumentRow,
  DocumentSection, DocumentSectionKey, PersonLite, PropertyLite,
} from "./groupDocumentsTypes";

const vinculoRank: Record<string, number> = { TITULAR: 0, CONJUGE: 1, FILHO: 2, NETO: 3, BISNETO: 4 };
const entityRank: Record<DocumentEntityType, number> = { FAMILIA: 0, PESSOA: 1, IMOVEL: 2, SOCIEDADE: 3, ATIVO: 4, CERTIDAO: 5 };

export function isResolvedStatus(status: string): boolean {
  return isResolvedDocumentStatus(status);
}

type GroupContext = {
  familyName?: string | null; people: PersonLite[]; properties: PropertyLite[];
  companies: CompanyLite[]; assets?: AssetLite[];
};

function describePerson(entityId: string, ctx: GroupContext, personById: Map<string, PersonLite>) {
  const person = personById.get(entityId);
  const parent = person?.parentPersonId ? personById.get(person.parentPersonId)?.fullName ?? null : null;
  const parts = [person?.vinculo ? vinculoLabels[person.vinculo] : null, parent ? `filho(a) de ${parent}` : null].filter(Boolean);
  const index = person ? ctx.people.findIndex(entry => entry.id === person.id) : 99;
  return {
    title: person?.fullName ?? "Pessoa não encontrada",
    subtitle: parts.length ? parts.join(" · ") : null,
    sort: entityRank.PESSOA * 1000 + (person ? (vinculoRank[person.vinculo ?? ""] ?? 9) : 9) * 10 + index,
  };
}

function describeIndexed<T extends { id: string }>(
  list: T[], entityId: string, baseRank: number, pickTitle: (entry: T) => string, fallback: string, subtitle: string | null = null
) {
  const index = list.findIndex(entry => entry.id === entityId);
  return {
    title: index >= 0 ? pickTitle(list[index]) : fallback,
    subtitle,
    sort: baseRank * 1000 + (index >= 0 ? index : 99),
  };
}

function describeEntity(doc: DocumentRow, ctx: GroupContext, personById: Map<string, PersonLite>) {
  if (doc.entityType === "FAMILIA") {
    return { title: ctx.familyName || "Documentos da família", subtitle: "Requisitos gerais do caso", sort: entityRank.FAMILIA * 1000 };
  }
  if (doc.entityType === "PESSOA") return describePerson(doc.entityId, ctx, personById);
  if (doc.entityType === "IMOVEL") return describeIndexed(ctx.properties, doc.entityId, entityRank.IMOVEL, entry => entry.description, "Imóvel");
  if (doc.entityType === "SOCIEDADE") return describeIndexed(ctx.companies, doc.entityId, entityRank.SOCIEDADE, entry => entry.legalName, "Sociedade");
  if (doc.entityType === "ATIVO") return describeIndexed(ctx.assets ?? [], doc.entityId, entityRank.ATIVO, entry => entry.description, "Ativo", "Demais ativos · Requisitos documentais");
  return { title: "Outros documentos", subtitle: null, sort: 99 };
}

export function groupDocumentsByMember(documents: DocumentRow[], ctx: GroupContext): DocumentGroup[] {
  const personById = new Map((ctx.people ?? []).map(person => [person.id, person]));
  const buckets = new Map<string, DocumentGroup>();
  for (const doc of documents) {
    const kind: DocumentGroup["kind"] = doc.isCertidao ? "CERTIDAO" : "DOCUMENTO";
    const key = `${kind === "CERTIDAO" ? "CERT:" : ""}${doc.entityType}:${doc.entityId}`;
    const existing = buckets.get(key);
    if (existing) { existing.documents.push(doc); continue; }
    buckets.set(key, { key, entityType: doc.entityType, entityId: doc.entityId, ...describeEntity(doc, ctx, personById), documents: [doc], kind });
  }
  return Array.from(buckets.values()).sort((left, right) => left.sort - right.sort || left.title.localeCompare(right.title, "pt-BR"));
}

export function buildDocumentSections(groups: DocumentGroup[]): DocumentSection[] {
  return (Object.keys(SECTION_META) as DocumentSectionKey[])
    .map(key => {
      const meta = SECTION_META[key];
      return {
        key, title: meta.title, description: meta.description,
        groups: groups.filter(group => meta.entityTypes.includes(group.entityType) && (group.kind === "CERTIDAO") === meta.certidoes),
      };
    })
    .filter(section => section.groups.length > 0);
}
