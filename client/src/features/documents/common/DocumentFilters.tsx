import { User, Building2, BarChart3, RefreshCw } from "lucide-react";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Button } from "@/components/ui/button";

type DocumentGroupSummary = { documents: Array<{ status: string }> };

interface DocumentFiltersProps {
  viewType: "DOCUMENTOS" | "CERTIDOES";
  setViewType: (value: "DOCUMENTOS" | "CERTIDOES") => void;
  selectedMember: { type: "PESSOA" | "SOCIEDADE"; id: string } | null;
  setSelectedMember: (value: { type: "PESSOA" | "SOCIEDADE"; id: string } | null) => void;
  showSummary: boolean;
  setShowSummary: (show: boolean) => void;
  people: Array<{ id: string; fullName: string }>;
  companies: Array<{ id: string; legalName: string }>;
  canEditFlag: boolean;
  syncing: boolean;
  setSyncing: (syncing: boolean) => void;
  generate: { isPending: boolean; mutate: (input: { familyId: string }) => void };
  familyId: string;
  viewGroups: DocumentGroupSummary[];
  isResolvedStatus: (status: string) => boolean;
}

export function DocumentFilters({
  viewType, setViewType, setSelectedMember, showSummary, setShowSummary,
  people, companies, canEditFlag, syncing, setSyncing, generate, familyId,
  viewGroups, isResolvedStatus,
}: DocumentFiltersProps) {
  const resolvedCount = viewGroups.reduce(
    (acc, group) => acc + group.documents.filter(doc => isResolvedStatus(doc.status)).length,
    0
  );
  const totalCount = viewGroups.reduce((acc, group) => acc + group.documents.length, 0);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex items-center gap-2">
        <p className="text-xs text-lucathi-gray">Membro / sociedade</p>
        <Select onValueChange={value => setSelectedMember(value ? { type: value as "PESSOA" | "SOCIEDADE", id: value.split(":")[1] } : null)}>
          <SelectTrigger><SelectValue placeholder="Todos os membros" /></SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Pessoas</SelectLabel>
              {people.map(person => (
                <SelectItem key={person.id} value={`PESSOA:${person.id}`}>{person.fullName}</SelectItem>
              ))}
            </SelectGroup>
            <SelectGroup>
              <SelectLabel>Sociedades</SelectLabel>
              {companies.map(company => (
                <SelectItem key={company.id} value={`SOCIEDADE:${company.id}`}>{company.legalName}</SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <ToggleGroup type="single" value={viewType} onValueChange={value => setViewType(value as "DOCUMENTOS" | "CERTIDOES")} className="ml-3">
        <ToggleGroupItem value="DOCUMENTOS"><User className="mr-2 size-3.5" /> Documentos</ToggleGroupItem>
        <ToggleGroupItem value="CERTIDOES"><Building2 className="mr-2 size-3.5" /> Certidões</ToggleGroupItem>
      </ToggleGroup>
      <Button variant={showSummary ? "default" : "outline"} size="sm" onClick={() => setShowSummary(!showSummary)}>
        <BarChart3 className="mr-1.5 size-4" /> Resumo
      </Button>
      {canEditFlag ? (
        <Button
          variant="outline" size="sm" disabled={syncing || generate.isPending}
          onClick={() => { setSyncing(true); generate.mutate({ familyId }); }}
        >
          <RefreshCw className="mr-1.5 size-4" /> Gerar requisitos
        </Button>
      ) : null}
      {viewGroups.length > 0 ? (
        <div className="ml-auto rounded-xl bg-lucathi-mist px-3 py-2 text-right">
          <p className="font-subtitle text-xs font-semibold uppercase tracking-wider text-lucathi-gray">Progresso</p>
          <p className="text-sm font-semibold text-lucathi-navy">{resolvedCount}/{totalCount} resolvidos</p>
        </div>
      ) : null}
    </div>
  );
}
