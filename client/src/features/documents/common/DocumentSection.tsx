import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DocumentSection as DocumentSectionType } from "../groupDocuments";

type SectionDoc = DocumentSectionType["groups"][number]["documents"][number];
const isResolved = (status: string) =>
  status === "VALIDADO" || status === "NAO_POSSUI" || status === "DISPENSADO";

interface DocumentSectionProps {
  section: DocumentSectionType;
  isOpen: boolean;
  onToggle: () => void;
  groups: DocumentSectionType["groups"];
  onGroupToggle: (groupKey: string) => void;
  openGroups: Record<string, boolean>;
  renderDocument?: (document: SectionDoc, groupKey: string) => React.ReactNode;
}

export function DocumentSection({
  section, isOpen, onToggle, groups, onGroupToggle, openGroups, renderDocument,
}: DocumentSectionProps) {
  const allDocs = section.groups.flatMap(group => group.documents ?? []);
  const sectionResolved = allDocs.filter(doc => isResolved(doc.status)).length;

  return (
    <section className="rounded-2xl border border-lucathi-line bg-lucathi-mist/40 p-4">
      <Button type="button" variant="ghost" className="flex h-auto w-full flex-wrap items-center justify-between gap-2 whitespace-normal p-0 text-left font-normal hover:bg-transparent" onClick={onToggle} aria-expanded={isOpen}>
        <div className="flex items-center gap-2">
          <ChevronDown className={`size-4 text-lucathi-gray transition-transform ${isOpen ? "" : "-rotate-90"}`} />
          <div>
            <p className="font-display text-lg text-lucathi-navy">{section.title}</p>
            <p className="text-xs text-lucathi-gray">{section.description}</p>
          </div>
        </div>
        <span className="rounded-full bg-card px-2.5 py-1 text-xs font-semibold text-lucathi-navy">
          {sectionResolved}/{allDocs.length} resolvidos
        </span>
      </Button>

      {isOpen && (
        <div className="mt-3 space-y-4">
          {groups.map(group => {
            const groupOpen = Boolean(openGroups[group.key]);
            const docs = group.documents ?? [];
            const groupResolved = docs.filter(doc => isResolved(doc.status)).length;
            return (
              <div key={group.key} className="rounded-2xl border border-lucathi-line/80 bg-card/70 p-4">
                <Button type="button" variant="ghost" className="flex h-auto w-full flex-wrap items-center justify-between gap-2 whitespace-normal p-0 text-left font-normal hover:bg-transparent" onClick={() => onGroupToggle(group.key)} aria-expanded={groupOpen}>
                  <div className="flex items-center gap-2">
                    <ChevronDown className={`size-4 text-lucathi-gray transition-transform ${groupOpen ? "" : "-rotate-90"}`} />
                    <div>
                      <p className="text-sm font-semibold text-lucathi-navy">{group.title}</p>
                      {group.subtitle ? <p className="text-xs text-lucathi-gray">{group.subtitle}</p> : null}
                    </div>
                  </div>
                  <span className="rounded-full bg-lucathi-mist px-2.5 py-1 text-xs font-semibold text-lucathi-navy">
                    {groupResolved}/{docs.length} resolvidos
                  </span>
                </Button>
                {groupOpen && (
                  <div className="mt-3 space-y-3">
                    {docs.map(doc =>
                      renderDocument ? (
                        renderDocument(doc, group.key)
                      ) : (
                        <div key={doc.id} className="rounded-xl border border-lucathi-line bg-card p-3">
                          <p className="text-sm font-semibold text-lucathi-navy">{doc.category}</p>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
