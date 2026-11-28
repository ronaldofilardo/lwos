import { useState, type FormEvent } from "react";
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
import { LabeledField } from "@/components/LabeledField";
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
  parseNumeroPtBR,
} from "@shared/validation/dinheiro";
import { useMoneyInput } from "@/shared/hooks/useMoneyInput";

type Person = { id: string; fullName: string };

function parseDeclaredValue(raw: string): number | null {
  const value = parseNumeroPtBR(raw);
  return value !== null && value > 0 && value <= MAX_DINHEIRO ? value : null;
}

const selectClass = "h-10 rounded-md border border-input bg-background px-3 text-sm";

export function AssetCreateModal({
  open,
  familyId,
  people,
  onClose,
}: {
  open: boolean;
  familyId: string;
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

  const reset = () => {
    setDescription("");
    setCategory("");
    setDeclaredValue("");
    setOwnerPersonId("");
    setNotes("");
  };

  const create = trpc.assets.create.useMutation({
    onSuccess: () => {
      utils.assets.list.invalidate({ familyId });
      reset();
      toast.success("Ativo registrado na Due Diligence.");
      onClose();
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const parsedValue = parseDeclaredValue(declaredValue);
  const valid =
    description.trim().length >= 2 &&
    Boolean(category) &&
    parsedValue !== null &&
    Boolean(ownerPersonId);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!valid || parsedValue === null) return;
    create.mutate({
      familyId,
      category: category as AssetCategory,
      description: description.trim(),
      declaredValue: parsedValue,
      ownerPersonId,
      notes: notes.trim() || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={val => (!val ? onClose() : null)}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl text-lucathi-navy">
            Cadastrar Demais Ativos
          </DialogTitle>
          <DialogDescription>
            Registre investimentos, veículos e outros ativos patrimoniais.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3">
          <LabeledField label="Descrição do ativo *">
            {id => (
              <Input
                id={id}
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder=""
                className="h-10"
              />
            )}
          </LabeledField>

          <LabeledField label="Categoria *">
            {id => (
              <select
                id={id}
                value={category}
                onChange={e => setCategory(e.target.value)}
                className={selectClass}
              >
                <option value="">Selecione</option>
                {ASSET_CATEGORY_VALUES.map(value => (
                  <option key={value} value={value}>
                    {ASSET_CATEGORY_LABELS[value]}
                  </option>
                ))}
              </select>
            )}
          </LabeledField>

          <LabeledField label={`${DECLARED_VALUE_LABEL} *`}>
            {id => (
              <>
                <Input id={id} className="h-10" {...moneyInputProps} />
                {declaredValue.trim() && parsedValue === null ? (
                  <span className="text-xs text-status-danger-text">
                    Valor inválido. Use o formato 100.000,00 (maior que zero).
                  </span>
                ) : null}
              </>
            )}
          </LabeledField>

          <LabeledField label="Titular *">
            {id => (
              <select
                id={id}
                value={ownerPersonId}
                onChange={e => setOwnerPersonId(e.target.value)}
                className={selectClass}
              >
                <option value="">Selecione</option>
                {people.map(person => (
                  <option key={person.id} value={person.id}>
                    {person.fullName}
                  </option>
                ))}
              </select>
            )}
          </LabeledField>

          <LabeledField label="Observações">
            {id => (
              <Textarea
                id={id}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder=""
                rows={3}
                maxLength={8000}
                className="min-h-20 resize-y"
              />
            )}
          </LabeledField>

          <p className="text-xs text-lucathi-gray">* - campo obrigatório</p>

          <DialogFooter className="gap-2 border-t border-lucathi-line pt-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!valid || create.isPending}>
              {create.isPending ? "Cadastrando…" : "Cadastrar Ativo"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
