import { Crown, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

type PersonRowActionsProps = {
  isTitular: boolean;
  canEditFlag: boolean;
  markingPrimary: boolean;
  onSetPrimary: () => void;
  onEdit: () => void;
  onDelete: () => void;
};

export function PersonRowActions({
  isTitular,
  canEditFlag,
  markingPrimary,
  onSetPrimary,
  onEdit,
  onDelete,
}: PersonRowActionsProps) {
  return (
    <div className="flex items-center gap-1">
      {isTitular ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-lucathi-navy/10 px-2.5 py-1 text-xs font-semibold text-lucathi-navy">
          <Crown className="size-3.5" /> Titular
        </span>
      ) : canEditFlag ? (
        <Button
          variant="ghost"
          size="sm"
          className="h-auto px-2 py-1 text-xs text-lucathi-gray"
          disabled={markingPrimary}
          onClick={onSetPrimary}
        >
          Definir como titular
        </Button>
      ) : null}
      {canEditFlag && (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="h-auto px-2 py-1 text-xs text-lucathi-gray"
            onClick={onEdit}
          >
            <Pencil className="mr-1 size-3" /> Editar
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-auto px-2 py-1 text-xs text-status-danger-text hover:text-status-danger-text/80"
            onClick={onDelete}
          >
            <Trash2 className="mr-1 size-3" /> Excluir
          </Button>
        </>
      )}
    </div>
  );
}
