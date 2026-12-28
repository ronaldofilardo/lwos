import { useState } from "react";
import { FileText, ThumbsDown, ThumbsUp, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { formatDateOnlyBR } from "@shared/validation/datas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";

export type LeadRecord = {
  id: string; fullName: string; taxId: string; email: string;
  birthDate: string; fileUrl: string; fileName: string;
  status: "PENDENTE" | "ACEITO" | "RECUSADO";
};

const civilStatusOptions = [
  { value: "SOLTEIRO", label: "Solteiro(a)" }, { value: "CASADO", label: "Casado(a)" },
  { value: "UNIAO_ESTAVEL", label: "União Estável" }, { value: "DIVORCIADO", label: "Divorciado(a)" },
  { value: "VIUVO", label: "Viúvo(a)" },
] as const;

const maritalRegimeOptions = [
  { value: "CPB", label: "Comunhão Parcial de Bens" }, { value: "CUB", label: "Comunhão Universal de Bens" },
  { value: "STB", label: "Separação Total de Bens" }, { value: "STOB", label: "Separação Obrigatória de Bens" },
  { value: "NA", label: "Não Aplicável" },
] as const;

export function LeadCard({ lead, canAccept, canReject }: { lead: LeadRecord; canAccept: boolean; canReject: boolean }) {
  const trpcUtils = trpc.useUtils();
  const [showAccept, setShowAccept] = useState(false);
  const [familyName, setFamilyName] = useState(lead.fullName);
  const [civilStatus, setCivilStatus] = useState<(typeof civilStatusOptions)[number]["value"]>("SOLTEIRO");
  const [maritalRegime, setMaritalRegime] = useState<(typeof maritalRegimeOptions)[number]["value"]>("NA");

  const accept = trpc.leads.accept.useMutation({
    onSuccess: () => { toast.success("Interessado aceito — família criada."); trpcUtils.leads.list.invalidate(); },
    onError: error => toast.error(errorMessage(error)),
  });
  const reject = trpc.leads.reject.useMutation({
    onSuccess: () => { toast.success("Interessado recusado."); trpcUtils.leads.list.invalidate(); },
    onError: error => toast.error(errorMessage(error)),
  });

  return (
    <div className="rounded-xl border border-lucathi-line p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-lucathi-navy">{lead.fullName}</p>
          <p className="text-xs text-lucathi-gray">CPF {lead.taxId}, {lead.email}, nasc. {formatDateOnlyBR(lead.birthDate)}</p>
        </div>
        <a href={lead.fileUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-sm font-medium text-lucathi-navy hover:underline">
          <FileText className="size-4" /> Ver documento
        </a>
      </div>
      {showAccept && canAccept ? (
        <div className="mt-4 space-y-3 rounded-lg bg-lucathi-mist/50 p-4">
          <div className="space-y-1.5">
            <label htmlFor={`lead-name-${lead.id}`} className="text-xs font-medium">Nome da família</label>
            <Input id={`lead-name-${lead.id}`} value={familyName} onChange={event => setFamilyName(event.target.value)} className="h-9 text-sm" />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor={`lead-civil-${lead.id}`} className="text-xs font-medium">Estado civil</label>
              <select id={`lead-civil-${lead.id}`} value={civilStatus} onChange={event => setCivilStatus(event.target.value as typeof civilStatus)} className="h-9 w-full rounded-md border border-input px-2 text-sm">
                {civilStatusOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor={`lead-regime-${lead.id}`} className="text-xs font-medium">Regime de bens</label>
              <select id={`lead-regime-${lead.id}`} value={maritalRegime} onChange={event => setMaritalRegime(event.target.value as typeof maritalRegime)} className="h-9 w-full rounded-md border border-input px-2 text-sm">
                {maritalRegimeOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <Button size="sm" disabled={accept.isPending} onClick={() => accept.mutate({ leadId: lead.id, familyName, civilStatus, maritalRegime })}>
              <UserPlus className="mr-1.5 size-4" /> Confirmar e criar família
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setShowAccept(false)}>Cancelar</Button>
          </div>
        </div>
      ) : (
        <div className="mt-3 flex gap-2">
          {canAccept && <Button size="sm" onClick={() => setShowAccept(true)}><ThumbsUp className="mr-1.5 size-4" /> Aceitar</Button>}
          {canReject && <Button size="sm" variant="outline" disabled={reject.isPending} onClick={() => reject.mutate({ leadId: lead.id })}><ThumbsDown className="mr-1.5 size-4" /> Recusar</Button>}
        </div>
      )}
    </div>
  );
}
