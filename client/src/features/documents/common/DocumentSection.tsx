import { ChevronDown } from "lucide-react";
import type { DocumentSection } from "./groupDocuments";

interface DocumentSectionProps {
  section: DocumentSection;
  isOpen: boolean;
  onToggle: () => void;
  groups: DocumentSection["groups"];
  onGroupToggle: (groupKey: string) => void;
  openGroups: Record<string, boolean>;
}

export function DocumentSection({
  section,
  isOpen,
  onToggle,
  groups,
  onGroupToggle,
  openGroups,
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
        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-lucathi-navy">
          {section.groups.flatMap(g => g.documents ?? []).filter(d => d.status === "VALIDADO" || d.status === "NAO_POSSUI" || d.status === "DISPENSADO").length}/{section.groups.flatMap(g => g.documents ?? []).length} resolvidos
        </span>
      </button>

      {isOpen && (
        <div className="mt-3 space-y-4">
          {groups.map(group => {
            const groupOpen = Boolean(openGroups[group.key]);
            const groupResolved = (group.documents ?? []).filter(d => d.status === "VALIDADO" || d.status === "NAO_POSSUI" || d.status === "DISPENSADO").length;
            return (
              <div key={group.key} className="rounded-2xl border border-lucathi-line/80 bg-white/70 p-4">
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
                    {(group.documents ?? []).map(document => (
                      <DocumentItem key={document.id} document={document} groupKey={group.key} />
                    ))}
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