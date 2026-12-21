import { Building2, FileStack, Home, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

type EntitySelection = { type: "PESSOA" | "IMOVEL" | "SOCIEDADE"; id: string } | null;

interface EntitySelectorsProps {
  tab: "FAMILIARES" | "IMOVEIS" | "SOCIEDADES"; setTab: (value: "FAMILIARES" | "IMOVEIS" | "SOCIEDADES") => void;
  viewType: "DOCUMENTOS" | "CERTIDOES"; setViewType: (value: "DOCUMENTOS" | "CERTIDOES") => void;
  selectedEntity: EntitySelection; setSelectedEntity: (value: EntitySelection) => void;
  people: { id: string; fullName: string }[]; properties: { id: string; description: string }[];
  companies: { id: string; legalName: string }[];
  personName: Map<string, string>; propertyName: Map<string, string>; companyName: Map<string, string>;
}

const SELECT_META = {
  FAMILIARES: { label: "Familiar", group: "Pessoas", placeholder: "Selecione um familiar", type: "PESSOA" as const },
  SOCIEDADES: { label: "Sociedade", group: "Sociedades", placeholder: "Selecione uma sociedade", type: "SOCIEDADE" as const },
  IMOVEIS: { label: "Imóvel", group: "Imóveis", placeholder: "Selecione um imóvel", type: "IMOVEL" as const },
};

export function EntitySelectors({
  tab, setTab, viewType, setViewType, selectedEntity, setSelectedEntity,
  people, properties, companies, personName, propertyName, companyName,
}: EntitySelectorsProps) {
  const meta = SELECT_META[tab];
  const entries = tab === "FAMILIARES"
    ? people.map(entry => ({ id: entry.id, name: entry.fullName }))
    : tab === "SOCIEDADES"
      ? companies.map(entry => ({ id: entry.id, name: entry.legalName }))
      : properties.map(entry => ({ id: entry.id, name: entry.description }));
  const nameMap = tab === "FAMILIARES" ? personName : tab === "SOCIEDADES" ? companyName : propertyName;

  return (
    <div className="flex flex-wrap items-center gap-4">
      <ToggleGroup type="single" value={tab} onValueChange={value => setTab(value as EntitySelectorsProps["tab"])} className="shrink-0">
        <ToggleGroupItem value="FAMILIARES"><User className="mr-2 size-3.5" /> Familiares</ToggleGroupItem>
        <ToggleGroupItem value="IMOVEIS"><Home className="mr-2 size-3.5" /> Imóveis</ToggleGroupItem>
        <ToggleGroupItem value="SOCIEDADES"><Building2 className="mr-2 size-3.5" /> Sociedades</ToggleGroupItem>
      </ToggleGroup>
      {tab !== "IMOVEIS" && selectedEntity && (
        <ToggleGroup type="single" value={viewType} onValueChange={value => setViewType(value as "DOCUMENTOS" | "CERTIDOES")} className="ml-3 shrink-0">
          <ToggleGroupItem value="DOCUMENTOS"><FileStack className="mr-2 size-3.5" /> Documentos</ToggleGroupItem>
          <ToggleGroupItem value="CERTIDOES"><FileStack className="mr-2 size-3.5" /> Certidões</ToggleGroupItem>
        </ToggleGroup>
      )}
      <div className="ml-3 w-64">
        <p className="text-xs text-lucathi-gray">{meta.label}</p>
        <Select onValueChange={value => setSelectedEntity(value ? { type: meta.type, id: value } : null)}>
          <SelectTrigger>
            <SelectValue placeholder={meta.placeholder}>
              {selectedEntity?.type === meta.type ? nameMap.get(selectedEntity.id) : undefined}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>{meta.group}</SelectLabel>
              {entries.map(entry => <SelectItem key={entry.id} value={entry.id}>{entry.name}</SelectItem>)}
            </SelectGroup>
          </SelectContent>
        </Select>
        {selectedEntity?.type === meta.type && (
          <Button size="sm" variant="ghost" onClick={() => setSelectedEntity(null)} className="ml-1">Limpar</Button>
        )}
      </div>
    </div>
  );
}
