import { ChevronDown } from "lucide-react";
import type { DocumentSection as DocumentSectionType } from "../groupDocuments";

interface DocumentSectionProps {
  section: DocumentSectionType;
  isOpen: boolean;
  onToggle: () => void;
  groups: DocumentSectionType["groups"];
  onGroupToggle: (groupKey: string) => void;
  openGroups: Record<string, boolean>;
  renderDocument?: (document: any, groupKey: string) => React.ReactNode;
}

export function DocumentSection({
  section,
  isOpen,
  onToggle,
  groups,
  onGroupToggle,
  openGroups,
  renderDocument,
}: DocumentSectionProps) {
  return (
    <section className="rounded-2xl border border-lucathi-line bg-lucathi-mist/40 p-4">
      <button
        type="button"
        className="flex w-full flex-wrap items-center justify-between gap-2 text-left"
        onClick={onToggle}
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2">
          <ChevronDown
            className={`size-4 text-lucathi-gray transition-transform ${isOpen ? "" : "-rotate-90"}`}
          />
          <div>
            <p className="font-display text-lg text-lucathi-navy">{section.title}</p>
            <p className="text-xs text-lucathi-gray">{section.description}</p>
          </div>
        </div>
        <span className="rounded-full bg-card px-2.5 py-1 text-xs font-semibold text-lucathi-navy">
          {section.groups.flatMap(g => g.documents ?? []).filter((d: any) => d.status === "VALIDADO" || d.status === "NAO_POSSUI" || d.status === "DISPENSADO").length}/{section.groups.flatMap(g => g.documents ?? []).length} resolvidos
        </span>
      </button>

      {isOpen && (
        <div className="mt-3 space-y-4">
          {groups.map(group => {
            const groupOpen = Boolean(openGroups[group.key]);
            const groupResolved = (group.documents ?? []).filter((d: any) => d.status === "VALIDADO" || d.status === "NAO_POSSUI" || d.status === "DISPENSADO").length;
            return (
              <div key={group.key} className="rounded-2xl border border-lucathi-line/80 bg-card/70 p-4">
                <button
                  type="button"
                  className="flex w-full flex-wrap items-center justify-between gap-2 text-left"
                  onClick={() => onGroupToggle(group.key)}
                  aria-expanded={groupOpen}
                >
                  <div className="flex items-center gap-2">
                    <ChevronDown className={`size-4 text-lucathi-gray transition-transform ${groupOpen ? "" : "-rotate-90"}`} />
                    <div>
                      <p className="text-sm font-semibold text-lucathi-navy">{group.title}</p>
                      {group.subtitle ? <p className="text-xs text-lucathi-gray">{group.subtitle}</p> : null}
                    </div>
                  </div>
                  <span className="rounded-full bg-lucathi-mist px-2.5 py-1 text-xs font-semibold text-lucathi-navy">
                    {groupResolved}/{(group.documents ?? []).length} resolvidos
                  </span>
                </button>
                {groupOpen && (
                  <div className="mt-3 space-y-3">
                    {(group.documents ?? []).map((document: any) =>
                      renderDocument ? (
                        renderDocument(document, group.key)
                      ) : (
                        <div key={document.id} className="rounded-xl border border-lucathi-line bg-card p-3">
                          <p className="text-sm font-semibold text-lucathi-navy">{document.category}</p>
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
