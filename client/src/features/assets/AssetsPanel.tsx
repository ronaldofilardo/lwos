import { useState } from "react";
import { Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  assetCategoryLabel,
  formatAssetValue,
  type AssetCategory,
} from "./assetLabels";
import {
  MAX_DINHEIRO,
  parseNumeroPtBR,
} from "@shared/validation/dinheiro";
import { useMoneyInput } from "@/shared/hooks/useMoneyInput";
import { AssetFormModal } from "./common/AssetFormModal";
import { AssetRow } from "./common/AssetRow";
import { DeleteAssetConfirmDialog } from "./common/DeleteAssetConfirmDialog";

type AssetRow = {
  id: string;
  category: string;
  description: string;
  declaredValue: string;
  ownerPersonId: string;
  notes: string | null;
};

function parseDeclaredValue(raw: string): number | null {
  const value = parseNumeroPtBR(raw);
  return value !== null && value > 0 && value <= MAX_DINHEIRO ? value : null;
}

const selectClass = "h-10 rounded-md border border-input bg-background px-3 text-sm";

export function AssetsPanel({ familyId }: { familyId: string }) {
  const utils = trpc.useUtils();
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("");
  const [declaredValue, setDeclaredValue] = useState("");
  const [ownerPersonId, setOwnerPersonId] = useState("");
  const [notes, setNotes] = useState("");
  const [editing, setEditing] = useState<AssetRow | null>(null);
  const [removing, setRemoving] = useState<AssetRow | null>(null);

  const people = trpc.people.list.useQuery({ familyId });
  const list = trpc.assets.list.useQuery({ familyId });

  const { inputProps: moneyInputProps } = useMoneyInput(
    declaredValue,
    setDeclaredValue
  );

  const create = trpc.assets.create.useMutation({
    onSuccess: () => {
      utils.assets.list.invalidate({ familyId });
      setDescription("");
      setCategory("");
      setDeclaredValue("");
      setOwnerPersonId("");
      setNotes("");
      toast.success("Ativo registrado na Due Diligence.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const remove = trpc.assets.remove.useMutation({
    onSuccess: () => {
      utils.assets.list.invalidate({ familyId });
      setRemoving(null);
      toast.success("Ativo excluído.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const parsedValue = parseDeclaredValue(declaredValue);
  const valid =
    description.trim().length >= 2 &&
    Boolean(category) &&
    parsedValue !== null &&
    Boolean(ownerPersonId);

  const submit = () => {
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

  const handleEdit = (asset: AssetRow) => setEditing(asset);
  const handleRemove = (asset: AssetRow) => setRemoving(asset);
  const confirmRemove = (asset: AssetRow) =>
    remove.mutate({ familyId, assetId: asset.id });

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
          <Wallet className="size-5" />
        </div>
        <div>
          <h2 className="font-display text-2xl text-lucathi-navy">Demais Ativos</h2>
          <p className="text-sm text-lucathi-gray">Investimentos, Veículos e Outros.</p>
        </div>
      </div>

      <div className="mt-4 grid gap-2 md:grid-cols-2">
        <LabeledField label="Descrição do ativo *">
          {id => (
            <Input
              id={id}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Ex.: Conta XP Investimentos, BMW X5"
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

        {/* Responsável → Titular */}
        <LabeledField label="Titular *">
          {id => (
            <select
              id={id}
              value={ownerPersonId}
              onChange={e => setOwnerPersonId(e.target.value)}
              className={selectClass}
            >
              <option value="">Selecione</option>
              {people.data?.map(person => (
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
              placeholder="Ex.: Banco XP, conta corrente"
              rows={3}
              maxLength={8000}
              className="min-h-20 resize-y"
            />
          )}
        </LabeledField>
      </div>

      <Button
        className="mt-3"
        disabled={!valid || create.isPending}
        onClick={submit}
      >
        <Plus className="mr-2 size-4" /> + Cadastrar Demais Ativos
      </Button>

      <div className="mt-5 space-y-2">
        {list.data?.map(asset => {
          const row: AssetRow = {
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
              onEdit={handleEdit}
              onRemove={handleRemove}
            />
          );
        })}
        {!list.data?.length ? (
          <p className="text-sm text-lucathi-gray">
            Nenhum ativo registrado na Due Diligence.
          </p>
        ) : null}
      </div>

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
        onConfirm={confirmRemove}
        isPending={remove.isPending}
      />
    </section>
  );
}
