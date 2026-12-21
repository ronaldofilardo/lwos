import { FileStack } from "lucide-react";
import { DocRowItem } from "./DocRowItem";
import { EntitySelectors } from "./EntitySelectors";
import { StatsHeader } from "./StatsHeader";
import { useRequirementsMapData } from "./useRequirementsMapData";

export function UnifiedRequirementsMap({ familyId }: { familyId: string }) {
  const state = useRequirementsMapData(familyId);

  if (state.documents.isLoading) {
    return (
      <div className="rounded-2xl border border-lucathi-line bg-card p-6">
        <p className="text-sm text-lucathi-gray">Carregando mapa de requisitos…</p>
      </div>
    );
  }

  return (
    <section className="space-y-4 rounded-2xl border border-lucathi-line/80 bg-card p-5 shadow-sm">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-lucathi-gray">
          <FileStack className="mr-1 inline size-3.5" /> Mapa visual de requisitos
        </p>
        <StatsHeader documents={state.documents.data ?? []} />
      </header>
      <EntitySelectors
        tab={state.tab} setTab={state.setTab} viewType={state.viewType} setViewType={state.setViewType}
        selectedEntity={state.selectedEntity} setSelectedEntity={state.setSelectedEntity}
        people={state.people} properties={state.properties} companies={state.companies}
        personName={state.personName} propertyName={state.propertyName} companyName={state.companyName}
      />
      {!state.selectedEntity ? (
        <div className="rounded-lg border border-dashed border-lucathi-line px-6 py-8 text-center text-lucathi-gray">
          <p>Selecione uma entidade para ver seus requisitos.</p>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-lucathi-navy">{state.entityLabel}</p>
            {state.tab !== "IMOVEIS" && (
              <span className="rounded-full bg-lucathi-mist px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-lucathi-gray">
                {state.viewType}
              </span>
            )}
          </div>
          {state.docsForEntity.length === 0 ? (
            <p className="rounded-lg border border-dashed border-lucathi-line px-3 py-2 text-xs text-lucathi-gray">
              Nenhum requisito desta entidade foi gerado ainda.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {state.docsForEntity.map(doc => {
                const name = doc.entityType === "CERTIDAO"
                  ? state.certidaoOwner.ownerByDocId.get(doc.id)
                  : state.selectedEntity?.type === "PESSOA"
                    ? state.personName.get(doc.entityId)
                    : state.selectedEntity?.type === "IMOVEL"
                      ? state.propertyName.get(doc.entityId)
                      : state.companyName.get(doc.entityId);
                return <DocRowItem key={doc.id} doc={doc} personName={name} />;
              })}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
