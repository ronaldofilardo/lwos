import { useState } from "react";
import { FilePlus2, Presentation } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { hoje } from "@shared/validation/datas";
import { LwrCard } from "./LwrCard";

export function LwrPanel({ familyId }: { familyId: string }) {
  const trpcUtils = trpc.useUtils();
  const [structure, setStructure] = useState("");
  const [canvaUrl, setCanvaUrl] = useState("");
  const [baseDate, setBaseDate] = useState(() => hoje());

  const list = trpc.lwr.list.useQuery({ familyId });
  const create = trpc.lwr.create.useMutation({
    onSuccess: () => {
      trpcUtils.lwr.list.invalidate({ familyId });
      setStructure("");
      setCanvaUrl("");
      toast.success("Versão do Lucathi Wealth Report (LWR) registrada.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const ready = structure.trim().length >= 10;
  const reportRows = list.data ?? [];

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
          <Presentation className="size-5" aria-hidden="true" />
        </div>
        <div>
          <h2 className="font-display text-2xl text-lucathi-navy">LWR — Lucathi Wealth Report</h2>
          <p className="text-sm text-lucathi-gray">
            Apresentação executiva personalizada (tailor-made / Canva) com diagnóstico, fragilidades e estrutura proposta.
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-dashed border-lucathi-line p-4">
        <p className="text-xs font-medium text-lucathi-gray">
          Registrar versão do LWR (apresentação sob medida)
        </p>
        <div className="mt-3 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <Label htmlFor="lwr-base-date" className="text-xs text-lucathi-gray">Data-base</Label>
              <Input id="lwr-base-date" type="date" value={baseDate} onChange={event => setBaseDate(event.target.value)} className="text-sm" />
            </div>
            <div className="space-y-1">
              <Label htmlFor="lwr-canva-url" className="text-xs text-lucathi-gray">Link da apresentação no Canva</Label>
              <Input id="lwr-canva-url" value={canvaUrl} onChange={event => setCanvaUrl(event.target.value)} placeholder="https://canva.com/..." className="text-sm" />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="lwr-structure" className="text-xs text-lucathi-gray">Síntese da estrutura proposta</Label>
            <Textarea id="lwr-structure" value={structure} onChange={event => setStructure(event.target.value)} placeholder="Diagnóstico, fragilidades mitigadas e estrutura sugerida..." rows={3} className="text-sm" />
          </div>
          <Button
            disabled={!ready || create.isPending}
            onClick={() => create.mutate({ familyId, baseDate, proposedStructure: structure.trim(), canvaUrl: canvaUrl.trim() || undefined })}
          >
            <FilePlus2 className="mr-2 size-4" aria-hidden="true" /> Registrar versão executiva do LWR
          </Button>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {list.isLoading ? (
          <p className="text-sm text-lucathi-gray">Carregando versões do LWR…</p>
        ) : list.isError ? (
          <p className="text-sm text-destructive">{errorMessage(list.error)}</p>
        ) : reportRows.length === 0 ? (
          <p className="text-sm text-lucathi-gray">Nenhuma versão de LWR registrada ainda.</p>
        ) : (
          reportRows.map(report => <LwrCard key={report.id} report={report} />)
        )}
      </div>
    </section>
  );
}
