import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { useMoneyInput } from "@/shared/hooks/useMoneyInput";
import { MAX_DINHEIRO, formatarDinheiro, parseNumeroPtBR } from "@shared/validation/dinheiro";
import type { AssetCategory } from "../assetLabels";
import { AssetFormFields } from "./AssetFormFields";

export type AssetRow = {
  id: string; category: string; description: string; declaredValue: string; ownerPersonId: string; notes: string | null;
};
type Person = { id: string; fullName: string };

function parseDeclaredValue(raw: string): number | null {
  const value = parseNumeroPtBR(raw);
  return value !== null && value > 0 && value <= MAX_DINHEIRO ? value : null;
}

export function AssetFormModal({ familyId, asset, people, onClose }: {
  familyId: string; asset: AssetRow | null; people: Person[]; onClose: () => void;
}) {
  const trpcUtils = trpc.useUtils();
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [declaredValue, setDeclaredValue] = useState("");
  const [ownerPersonId, setOwnerPersonId] = useState("");
  const [notes, setNotes] = useState("");
  const { inputProps: moneyInputProps } = useMoneyInput(declaredValue, setDeclaredValue);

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
      trpcUtils.assets.list.invalidate({ familyId });
      toast.success("Ativo atualizado.");
      onClose();
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const parsedValue = parseDeclaredValue(declaredValue);
  const valid = description.trim().length >= 2 && Boolean(category) && parsedValue !== null && Boolean(ownerPersonId);

  const submitAssetEdit = (event: FormEvent) => {
    event.preventDefault();
    if (!asset || parsedValue === null) return;
    update.mutate({
      assetId: asset.id, category: category as AssetCategory, description: description.trim(),
      declaredValue: parsedValue, ownerPersonId, notes: notes.trim() || undefined,
    });
  };

  return (
    <Dialog open={Boolean(asset)} onOpenChange={value => { if (!value && !update.isPending) onClose(); }}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-lucathi-navy">Editar ativo</DialogTitle>
          <DialogDescription>Campos editáveis do ativo selecionado.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submitAssetEdit} className="space-y-3">
          <AssetFormFields
            description={description} setDescription={setDescription} category={category} setCategory={setCategory}
            declaredValue={declaredValue} parsedValue={parsedValue} moneyInputProps={moneyInputProps}
            ownerPersonId={ownerPersonId} setOwnerPersonId={setOwnerPersonId} notes={notes} setNotes={setNotes}
            people={people ?? []} emptyOptionLabel="Selecione…"
          />
          <DialogFooter className="gap-2 border-t border-lucathi-line pt-3">
            <Button type="button" variant="outline" disabled={update.isPending} onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={!valid || update.isPending} aria-busy={update.isPending}>
              {update.isPending ? "Salvando…" : "Salvar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
