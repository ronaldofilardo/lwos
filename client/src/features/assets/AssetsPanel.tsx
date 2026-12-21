import { useState } from "react";
import { Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { errorMessage } from "@/lib/trpcError";
import { AssetFormModal } from "./common/AssetFormModal";
import { AssetCreateModal } from "./common/AssetCreateModal";
import { AssetRow } from "./common/AssetRow";
import { DeleteAssetConfirmDialog } from "./common/DeleteAssetConfirmDialog";

type AssetRowData = {
  id: string;
  category: string;
  description: string;
  declaredValue: string;
  ownerPersonId: string;
  notes: string | null;
};

export function AssetsPanel({ familyId }: { familyId: string }) {
  const trpcUtils = trpc.useUtils();
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<AssetRowData | null>(null);
  const [removing, setRemoving] = useState<AssetRowData | null>(null);

  const people = trpc.people.list.useQuery({ familyId });
  const list = trpc.assets.list.useQuery({ familyId });

  const remove = trpc.assets.remove.useMutation({
    onSuccess: () => {
      trpcUtils.assets.list.invalidate({ familyId });
      setRemoving(null);
      toast.success("Ativo excluído.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
            <Wallet className="size-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl text-lucathi-navy">Demais Ativos</h2>
            <p className="text-sm text-lucathi-gray">Investimentos, Veículos e Outros.</p>
          </div>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="mr-2 size-4" /> + Cadastrar Demais Ativos
        </Button>
      </div>

      <div className="mt-5 space-y-2">
        {list.data?.map(asset => {
          const row: AssetRowData = {
            id: asset.id,
            category: asset.category,
            description: asset.description,
            declaredValue: asset.declaredValue,
            ownerPersonId: asset.ownerPersonId,
            notes: asset.notes,
          };
          return (
            <AssetRow
              key={asset.id}
              asset={row}
              people={people.data ?? []}
              onEdit={setEditing}
              onRemove={setRemoving}
            />
          );
        })}
        {!list.data?.length ? (
          <p className="text-sm text-lucathi-gray">
            Nenhum ativo registrado na Due Diligence.
          </p>
        ) : null}
      </div>

      <AssetCreateModal
        open={createOpen}
        familyId={familyId}
        people={people.data ?? []}
        onClose={() => setCreateOpen(false)}
      />

      <AssetFormModal
        familyId={familyId}
        asset={editing}
        people={people.data ?? []}
        onClose={() => setEditing(null)}
      />

      <DeleteAssetConfirmDialog
        asset={removing}
        familyId={familyId}
        onClose={() => setRemoving(null)}
        onConfirm={asset => remove.mutate({ familyId, assetId: asset.id })}
        isPending={remove.isPending}
      />
    </section>
  );
}
