import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { useMoneyInput } from "@/shared/hooks/useMoneyInput";
import { MAX_DINHEIRO, parseNumeroPtBR } from "@shared/validation/dinheiro";
import type { AssetCategory } from "../assetLabels";
import { AssetFormFields } from "./AssetFormFields";

type Person = { id: string; fullName: string };

function parseDeclaredValue(raw: string): number | null {
  const value = parseNumeroPtBR(raw);
  return value !== null && value > 0 && value <= MAX_DINHEIRO ? value : null;
}

export function AssetCreateModal({ open, familyId, people, onClose }: {
  open: boolean; familyId: string; people: Person[]; onClose: () => void;
}) {
  const trpcUtils = trpc.useUtils();
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [declaredValue, setDeclaredValue] = useState("");
  const [ownerPersonId, setOwnerPersonId] = useState("");
  const [notes, setNotes] = useState("");
  const { inputProps: moneyInputProps } = useMoneyInput(declaredValue, setDeclaredValue);

  const reset = () => {
    setDescription(""); setCategory(""); setDeclaredValue(""); setOwnerPersonId(""); setNotes("");
  };
  const create = trpc.assets.create.useMutation({
    onSuccess: () => {
      trpcUtils.assets.list.invalidate({ familyId });
      reset();
      toast.success("Ativo registrado na Due Diligence.");
      onClose();
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const parsedValue = parseDeclaredValue(declaredValue);
  const valid = description.trim().length >= 2 && Boolean(category) && parsedValue !== null && Boolean(ownerPersonId);

  const submitAsset = (event: FormEvent) => {
    event.preventDefault();
    if (!valid || parsedValue === null) return;
    create.mutate({
      familyId, category: category as AssetCategory, description: description.trim(),
      declaredValue: parsedValue, ownerPersonId, notes: notes.trim() || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={val => (!val ? onClose() : null)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-lucathi-navy">Cadastrar Demais Ativos</DialogTitle>
          <DialogDescription>Registre investimentos, veículos e outros ativos patrimoniais.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submitAsset} className="space-y-3">
          <AssetFormFields
            description={description} setDescription={setDescription} category={category} setCategory={setCategory}
            declaredValue={declaredValue} parsedValue={parsedValue} moneyInputProps={moneyInputProps}
            ownerPersonId={ownerPersonId} setOwnerPersonId={setOwnerPersonId} notes={notes} setNotes={setNotes} people={people}
          />
          <DialogFooter className="gap-2 border-t border-lucathi-line pt-3">
            <Button type="button" variant="outline" onClick={onClose}>Cancelar</Button>
            <Button type="submit" disabled={!valid || create.isPending}>{create.isPending ? "Cadastrando…" : "Cadastrar Ativo"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
