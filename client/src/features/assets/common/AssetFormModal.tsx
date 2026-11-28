import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { errorMessage } from "@/lib/trpcError";
import {
  ASSET_CATEGORY_LABELS,
  ASSET_CATEGORY_VALUES,
  DECLARED_VALUE_LABEL,
  type AssetCategory,
} from "../assetLabels";
import {
  MAX_DINHEIRO,
  formatarDinheiro,
  parseNumeroPtBR,
} from "@shared/validation/dinheiro";
import { useMoneyInput } from "@/shared/hooks/useMoneyInput";

export type AssetRow = {
  id: string;
  category: string;
  description: string;
  declaredValue: string;
  ownerPersonId: string;
  notes: string | null;
};

type Person = { id: string; fullName: string };

function parseDeclaredValue(raw: string): number | null {
  const value = parseNumeroPtBR(raw);
  return value !== null && value > 0 && value <= MAX_DINHEIRO ? value : null;
}

const selectClass =
  "h-10 rounded-md border border-input bg-background px-3 text-sm";

export function AssetFormModal({
  familyId,
  asset,
  people,
  onClose,
}: {
  familyId: string;
  asset: AssetRow | null;
  people: Person[];
  onClose: () => void;
}) {
  const utils = trpc.useUtils();
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("");
  const [declaredValue, setDeclaredValue] = useState("");
  const [ownerPersonId, setOwnerPersonId] = useState("");
  const [notes, setNotes] = useState("");

  const { inputProps: moneyInputProps } = useMoneyInput(
    declaredValue,
    setDeclaredValue
  );

  useEffect(() => {
    if (!asset) return;
    setDescription(asset.description);
    setCategory(asset.category);
    setDeclaredValue(formatarDinheiro(Number(asset.declaredValue)));
    setOwnerPersonId(asset.ownerPersonId);
    setNotes(asset.notes ?? "");
  }, [asset]);

  const update = trpc.assets.update.useMutation({
    onSuccess: () => {
      utils.assets.list.invalidate({ familyId });
      toast.success("Ativo atualizado.");
      onClose();
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsedValue = parseDeclaredValue(declaredValue);
    if (!asset || parsedValue === null) return;
    update.mutate({
      assetId: asset.id,
      category: category as AssetCategory,
      description: description.trim(),
      declaredValue: parsedValue,
      ownerPersonId,
      notes: notes.trim() || undefined,
    });
  };

  const valid =
    description.trim().length >= 2 &&
    Boolean(category) &&
    parseDeclaredValue(declaredValue) !== null &&
    Boolean(ownerPersonId);

  return (
    <Dialog
      open={Boolean(asset)}
      onOpenChange={value => {
        if (!value) onClose();
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-lucathi-navy">
            Editar ativo
          </DialogTitle>
          <DialogDescription>
            Campos editáveis do ativo selecionado.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-lucathi-gray">
              Descrição
            </span>
            <Input
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="h-9"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-lucathi-gray">
              Categoria
            </span>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className={selectClass}
            >
              <option value="">Selecione…</option>
              {ASSET_CATEGORY_VALUES.map(value => (
                <option key={value} value={value}>
                  {ASSET_CATEGORY_LABELS[value]}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-lucathi-gray">
              {DECLARED_VALUE_LABEL}
            </span>
            <Input className="h-9" {...moneyInputProps} />
            {declaredValue.trim() &&
            parseDeclaredValue(declaredValue) === null ? (
              <span className="text-xs text-status-danger-text">
                Valor inválido. Use o formato 100.000,00 (maior que zero).
              </span>
            ) : null}
          </label>

          {/* Responsável → Titular */}
          <label className="block space-y-1">
            <span className="text-xs font-medium text-lucathi-gray">
              Titular
            </span>
            <select
              value={ownerPersonId}
              onChange={e => setOwnerPersonId(e.target.value)}
              className={selectClass}
            >
              <option value="">Selecione…</option>
              {(people ?? []).map(person => (
                <option key={person.id} value={person.id}>
                  {person.fullName}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-lucathi-gray">
              Observações
            </span>
            <Textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              rows={3}
              maxLength={8000}
              className="min-h-20 resize-y"
            />
          </label>

          <p className="text-xs text-lucathi-gray">* - campo obrigatório</p>

          <DialogFooter className="gap-2 border-t border-lucathi-line pt-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valid || update.isPending}>
              {update.isPending ? "Salvando…" : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
