import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { assetCategoryLabel, formatAssetValue, type AssetCategory } from "../assetLabels";
import type { AssetRow } from "./AssetFormModal";

interface AssetRowProps {
  asset: AssetRow;
  people: { id: string; fullName: string }[];
  onEdit: (asset: AssetRow) => void;
  onRemove: (asset: AssetRow) => void;
}

export function AssetRow({ asset, people, onEdit, onRemove }: AssetRowProps) {
  const owner = people.find(person => person.id === asset.ownerPersonId);

  return (
    <div className="flex flex-col gap-2 rounded-xl bg-lucathi-mist px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-semibold text-lucathi-navy">{asset.description}</p>
        <p className="text-xs text-lucathi-gray">{assetCategoryLabel(asset.category as AssetCategory)}</p>
        {owner ? <p className="text-xs text-lucathi-gray">Titular: {owner.fullName}</p> : null}
        {asset.notes ? (
          <p className="mt-0.5 whitespace-pre-wrap text-xs text-lucathi-gray">
            <span className="font-medium text-lucathi-navy">Observações:</span> {asset.notes}
          </p>
        ) : null}
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right text-xs">
          {asset.declaredValue ? (
            <p className="text-lucathi-gray tabular-nums">
              {formatAssetValue(asset.declaredValue, asset.category as AssetCategory)}
            </p>
          ) : null}
        </div>
        <Button size="sm" variant="outline" className="h-8 px-2 text-xs" onClick={() => onEdit(asset)}>
          <Pencil className="mr-1 size-3.5" /> Editar
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label="Excluir ativo"
          className="text-status-danger-text hover:bg-status-danger-bg hover:text-status-danger-text"
          onClick={() => onRemove(asset)}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
    </div>
  );
}