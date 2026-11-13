import { useMemo } from "react";
import { User, Home, Building2, FileStack } from "lucide-react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Button } from "@/components/ui/button";

interface EntitySelectorsProps {
  tab: "FAMILIARES" | "IMOVEIS" | "SOCIEDADES";
  setTab: (value: "FAMILIARES" | "IMOVEIS" | "SOCIEDADES") => void;
  viewType: "DOCUMENTOS" | "CERTIDOES";
  setViewType: (value: "DOCUMENTOS" | "CERTIDOES") => void;
  selectedEntity: { type: "PESSOA" | "IMOVEL" | "SOCIEDADE"; id: string } | null;
  setSelectedEntity: (value: { type: "PESSOA" | "IMOVEL" | "SOCIEDADE"; id: string } | null) => void;
  people: { id: string; fullName: string }[];
  properties: { id: string; description: string }[];
  companies: { id: string; legalName: string }[];
  personName: Map<string, string>;
  propertyName: Map<string, string>;
  companyName: Map<string, string>;
}

export function EntitySelectors({
  tab,
  setTab,
  viewType,
  setViewType,
  selectedEntity,
  setSelectedEntity,
  people,
  properties,
  companies,
  personName,
  propertyName,
  companyName,
}: EntitySelectorsProps) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ToggleGroup type="single" value={tab} onValueChange={v => setTab(v as "FAMILIARES" | "IMOVEIS" | "SOCIEDADES")} className="shrink-0">
        <ToggleGroupItem value="FAMILIARES">
          <User className="mr-2 size-3.5" /> Familiares
        </ToggleGroupItem>
        <ToggleGroupItem value="IMOVEIS">
          <Home className="mr-2 size-3.5" /> Imóveis
        </ToggleGroupItem>
        <ToggleGroupItem value="SOCIEDADES">
          <Building2 className="mr-2 size-3.5" /> Sociedades
        </ToggleGroupItem>
      </ToggleGroup>

      {tab !== "IMOVEIS" && selectedEntity && (
        <ToggleGroup type="single" value={viewType} onValueChange={v => setViewType(v as "DOCUMENTOS" | "CERTIDOES")} className="shrink-0 ml-3">
          <ToggleGroupItem value="DOCUMENTOS">
            <FileStack className="mr-2 size-3.5" /> Documentos
          </ToggleGroupItem>
          <ToggleGroupItem value="CERTIDOES">
            <FileStack className="mr-2 size-3.5" /> Certidões
          </ToggleGroupItem>
        </ToggleGroup>
      )}

      {tab === "FAMILIARES" && (
        <div className="w-64 ml-3">
          <p className="text-xs text-lucathi-gray">Familiar</p>
          <Select onValueChange={value => setSelectedEntity(value ? { type: "PESSOA", id: value } : null)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione um familiar">
                {selectedEntity?.type === "PESSOA" ? personName.get(selectedEntity.id) : undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Pessoas</SelectLabel>
                {people.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.fullName}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {selectedEntity?.type === "PESSOA" && (
            <Button size="sm" variant="ghost" onClick={() => setSelectedEntity(null)} className="ml-1">
              Limpar
            </Button>
          )}
        </div>
      )}

      {tab === "SOCIEDADES" && (
        <div className="w-64 ml-3">
          <p className="text-xs text-lucathi-gray">Sociedade</p>
          <Select onValueChange={value => setSelectedEntity(value ? { type: "SOCIEDADE", id: value } : null)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione uma sociedade">
                {selectedEntity?.type === "SOCIEDADE" ? companyName.get(selectedEntity.id) : undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Sociedades</SelectLabel>
                {companies.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.legalName}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {selectedEntity?.type === "SOCIEDADE" && (
            <Button size="sm" variant="ghost" onClick={() => setSelectedEntity(null)} className="ml-1">
              Limpar
            </Button>
          )}
        </div>
      )}

      {tab === "IMOVEIS" && (
        <div className="w-64 ml-3">
          <p className="text-xs text-lucathi-gray">Imóvel</p>
          <Select onValueChange={value => setSelectedEntity(value ? { type: "IMOVEL", id: value } : null)}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione um imóvel">
                {selectedEntity?.type === "IMOVEL" ? propertyName.get(selectedEntity.id) : undefined}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectLabel>Imóveis</SelectLabel>
                {properties.map(p => (
                  <SelectItem key={p.id} value={p.id}>{p.description}</SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {selectedEntity?.type === "IMOVEL" && (
            <Button size="sm" variant="ghost" onClick={() => setSelectedEntity(null)} className="ml-1">
              Limpar
            </Button>
          )}
        </div>
      )}
    </div>
  );
}