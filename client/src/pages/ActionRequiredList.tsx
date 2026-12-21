import { StatusBadge } from "@/components/lucathi/StatusBadge";
import { DocumentActions } from "@/features/documents/common/DocumentActions";
import { useDocumentActions } from "@/features/documents/hooks/useDocumentActions";
import { trpc } from "@/lib/trpc";

const ACTION_STATUSES = new Set(["PENDENTE", "REJEITADO", "VENCIDO"]);

type PendingDoc = { id: string; entityType: string; entityId: string; status: string; category: string; currentVersion: number };

function resolveEntityLabel(
  doc: PendingDoc,
  people: Array<{ id: string; fullName: string }>,
  companies: Array<{ id: string; legalName: string }>,
  properties: Array<{ id: string; description: string }>,
  assets: Array<{ id: string; description: string }>
) {
  if (doc.entityType === "PESSOA") return people.find(entry => entry.id === doc.entityId)?.fullName ?? "Núcleo Familiar / Outro";
  if (doc.entityType === "SOCIEDADE") return companies.find(entry => entry.id === doc.entityId)?.legalName || "Holding sem nome";
  if (doc.entityType === "IMOVEL") return properties.find(entry => entry.id === doc.entityId)?.description || "Imóvel sem descrição";
  if (doc.entityType === "ATIVO") return assets.find(entry => entry.id === doc.entityId)?.description || "Ativo sem nome";
  return "Núcleo Familiar / Outro";
}

export function ActionRequiredList({ familyId }: { familyId: string }) {
  const documents = trpc.documents.list.useQuery({ familyId });
  const people = trpc.people.list.useQuery({ familyId });
  const companies = trpc.companies.list.useQuery({ familyId });
  const properties = trpc.properties.list.useQuery({ familyId });
  const assets = trpc.assets.list.useQuery({ familyId });
  const actions = useDocumentActions(familyId);

  const pending = (documents.data ?? []).filter(
    doc => doc.entityType !== "CERTIDAO" && ACTION_STATUSES.has(doc.status)
  );
  const groups = [
    { title: "Familiar e Pessoas", docs: pending.filter(doc => doc.entityType === "FAMILIA" || doc.entityType === "PESSOA") },
    { title: "Holdings e Sociedades", docs: pending.filter(doc => doc.entityType === "SOCIEDADE") },
    { title: "Imóveis", docs: pending.filter(doc => doc.entityType === "IMOVEL") },
    { title: "Investimentos e Outros Ativos", docs: pending.filter(doc => doc.entityType === "ATIVO") },
  ].filter(group => group.docs.length > 0);

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl text-lucathi-navy">Precisa da sua ação</h2>
          <p className="text-sm text-lucathi-gray">Documentos pendentes, vencidos ou que precisam de novo envio.</p>
        </div>
        <span className="rounded-full bg-lucathi-mist px-3 py-1 text-sm font-semibold text-lucathi-navy">{pending.length}</span>
      </header>
      <div className="mt-6 space-y-6">
        {documents.isLoading && <p className="text-sm text-lucathi-gray">Carregando documentos…</p>}
        {!documents.isLoading && !pending.length && (
          <p className="rounded-xl border border-dashed border-lucathi-line px-4 py-3 text-sm text-lucathi-gray">
            Nenhum documento precisa da sua ação no momento.
          </p>
        )}
        {groups.map(group => {
          const byEntity = group.docs.reduce<Record<string, typeof group.docs>>((acc, doc) => {
            const key = resolveEntityLabel(doc, people.data ?? [], companies.data ?? [], properties.data ?? [], assets.data ?? []);
            acc[key] = [...(acc[key] ?? []), doc];
            return acc;
          }, {});
          return (
            <div key={group.title} className="space-y-4">
              <h3 className="font-subtitle border-b pb-1 text-sm font-semibold uppercase tracking-wider text-lucathi-gray">{group.title}</h3>
              {Object.entries(byEntity).map(([entityName, docs]) => (
                <div key={entityName} className="space-y-3 rounded-2xl border border-lucathi-line bg-lucathi-mist p-4">
                  {entityName !== "Núcleo Familiar / Outro" && <h4 className="px-1 text-sm font-semibold text-lucathi-navy">{entityName}</h4>}
                  {docs.map(doc => (
                    <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-lucathi-line/60 bg-card p-4 shadow-sm">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-lucathi-navy">{doc.category}</p>
                        <div className="mt-1 flex items-center gap-2">
                          <StatusBadge status={doc.status} />
                          <span className="text-xs text-lucathi-gray">{doc.currentVersion ? `v${doc.currentVersion} enviada` : "ainda não enviada"}</span>
                        </div>
                      </div>
                      <DocumentActions
                        documentId={doc.id} canReview={false} busy={actions.uploading} status={doc.status}
                        onUpload={file => actions.upload(doc.id, file)}
                        onReview={async () => undefined} onDispense={async () => undefined}
                      />
                    </div>
                  ))}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </section>
  );
}
