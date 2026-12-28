import { Folder } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { MetricCard } from "@/components/lucathi/MetricCard";
import { DashboardSkeleton } from "@/components/lucathi/skeletons/RouteSkeleton";
import { useAuth } from "@/_core/hooks/useAuth";
import ClientFamilyDashboard from "./ClientFamilyDashboard";
import { isClient } from "@shared/domain/permissions";

export default function Dashboard() {
  const { user } = useAuth();
  if (isClient(user?.role)) return <ClientFamilyDashboard />;
  return <TeamDashboard />;
}

function TeamDashboard() {
  const dashboard = trpc.families.getDashboard.useQuery();
  const storage = trpc.families.listStorage.useQuery();

  if (dashboard.isLoading || storage.isLoading) return <DashboardSkeleton />;
  if (dashboard.isError) return <div className="p-8 text-center text-status-danger-text">Erro ao carregar dashboard</div>;

  const { totalFamilies, totalPeople, totalDocuments, families } = dashboard.data ?? { totalFamilies: 0, totalPeople: 0, totalDocuments: 0, families: [] };

  const storageBytes = storage.data ? storage.data.reduce((acc: number, file: { isDirectory: boolean; size: number }) => acc + (file.isDirectory ? 0 : file.size), 0) : 0;
  const storageLabel = storage.data && storage.data.length ? `${(storageBytes / 1024).toFixed(1)} KB` : "—";

  return <section className="space-y-8">
    <div className="grid gap-4 md:grid-cols-4">
      <MetricCard label="Famílias" value={String(totalFamilies)} />
      <MetricCard label="Pessoas" value={String(totalPeople)} />
      <MetricCard label="Documentos" value={String(totalDocuments)} />
      <MetricCard label="Armazenamento" value={storageLabel} />
    </div>
    <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
      <FamiliesList families={families} />
      <StorageList files={storage.data ?? []} />
    </div>
  </section>;
}

function FamiliesList({ families }: { families: { id: string; name: string; peopleCount: number; documentsCount: number }[] }) {
  return <div className="rounded-2xl border border-lucathi-line bg-card p-6">
    <h2 className="font-display text-2xl text-lucathi-navy">Famílias</h2>
    <div className="mt-4 space-y-3">
      {families.length ? families.map(family => <FamilyRow key={family.id} family={family} />) : <p className="text-sm text-lucathi-gray">Nenhuma família cadastrada</p>}
    </div>
  </div>;
}

function FamilyRow({ family }: { family: { id: string; name: string; peopleCount: number; documentsCount: number } }) {
  return <div className="flex items-center justify-between rounded-xl border border-lucathi-line p-4">
    <div>
      <Link href={`/familias/${family.id}`} className="text-sm font-medium text-lucathi-navy hover:underline">{family.name}</Link>
      <p className="text-xs tabular-nums text-lucathi-gray">{family.peopleCount} pessoas, {family.documentsCount} documentos</p>
    </div>
    <Button asChild size="sm" variant="ghost">
      <Link href={`/familias/${family.id}`}>Abrir</Link>
    </Button>
  </div>;
}

function StorageList({ files }: { files: { path: string; size: number; isDirectory: boolean }[] }) {
  return <div className="rounded-2xl border border-lucathi-line bg-card p-6">
    <h2 className="font-display text-2xl text-lucathi-navy">Armazenamento Local</h2>
    <div className="mt-4 space-y-3">
      {files.length ? files.map((file, idx) => <StorageRow key={idx} file={file} />) : <p className="text-sm text-lucathi-gray">Nenhum arquivo no storage.</p>}
    </div>
  </div>;
}

function StorageRow({ file }: { file: { path: string; size: number; isDirectory: boolean } }) {
  return <div className="flex items-center justify-between rounded-xl border border-lucathi-line p-4">
    <div className="flex items-center gap-2"><Folder className="size-4 text-lucathi-navy" aria-hidden="true" /><span className="text-sm font-medium">{file.path}</span></div>
    <span className="text-xs tabular-nums text-lucathi-gray">{file.isDirectory ? "pasta" : `${(file.size / 1024).toFixed(1)} KB`}</span>
  </div>;
}
