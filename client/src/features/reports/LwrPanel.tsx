import { useState } from "react";
import { Presentation, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
          <Presentation className="size-5" />
        </div>
        <div>
          <h2 className="font-display text-2xl text-lucathi-navy">LWR — Lucathi Wealth Report</h2>
          <p className="text-sm text-lucathi-gray">
            Apresentação executiva personalizada (Taylor-made / Canva) com diagnóstico, fragilidades e estrutura proposta.
          </p>
        </div>
      </div>

      <div className="mt-5 rounded-xl border border-dashed border-lucathi-line p-4">
        <p className="font-subtitle text-xs font-semibold uppercase tracking-[0.12em] text-lucathi-gray">
          Registrar Versão do LWR (Apresentação Taylor-Made)
        </p>
        <div className="mt-3 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input type="date" value={baseDate} onChange={event => setBaseDate(event.target.value)} className="text-sm" />
            <Input
              value={canvaUrl}
              onChange={event => setCanvaUrl(event.target.value)}
              placeholder="Link da Apresentação no Canva (https://canva.com/...)"
              className="text-sm"
            />
          </div>
          <Textarea
            value={structure}
            onChange={event => setStructure(event.target.value)}
            placeholder="Síntese da Estrutura Proposta & Fragilidades Mitigadas..."
            rows={3}
            className="text-sm"
          />
          <Button
            disabled={!ready || create.isPending}
            onClick={() =>
              create.mutate({
                familyId,
                baseDate,
                proposedStructure: structure.trim(),
                canvaUrl: canvaUrl.trim() || undefined,
              })
            }
          >
            <Sparkles className="mr-2 size-4" /> Registrar Versão Executiva do LWR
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
