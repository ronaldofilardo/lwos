import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  indexedUnitName: string;
  indexedUnitValue: string;
  onIndexedUnitChange: (name: string, val: string) => void;
  onAdd: () => void;
}

export function UfIndexedUnitHeader({
  indexedUnitName,
  indexedUnitValue,
  onIndexedUnitChange,
  onAdd,
}: Props) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-lucathi-line/70 bg-card p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <label htmlFor="indexedUnitName" className="text-[11px] font-medium text-lucathi-gray">
            Unidade Indexada (opcional)
          </label>
          <Input
            id="indexedUnitName"
            type="text"
            placeholder="Ex: UFESP, UFIR-RJ"
            value={indexedUnitName}
            onChange={event => onIndexedUnitChange(event.target.value, indexedUnitValue)}
            className="mt-1 h-8 w-auto border-lucathi-line px-2 text-xs text-lucathi-navy"
          />
        </div>
        <div>
          <label htmlFor="indexedUnitValue" className="text-[11px] font-medium text-lucathi-gray">
            Valor da Unidade em R$
          </label>
          <Input
            id="indexedUnitValue"
            type="number"
            step="any"
            placeholder="Ex: 35.36"
            value={indexedUnitValue}
            onChange={event => onIndexedUnitChange(indexedUnitName, event.target.value)}
            className="mt-1 h-8 w-28 border-lucathi-line px-2 text-xs text-lucathi-navy"
          />
        </div>
      </div>
      <Button
        size="sm"
        onClick={onAdd}
        className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
      >
        <Plus className="size-3.5" /> Adicionar Faixa
      </Button>
    </div>
  );
}
