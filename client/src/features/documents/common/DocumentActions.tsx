import { useId, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { hoje } from "@shared/validation/datas";
import { DocumentDispenseForm } from "./DocumentDispenseForm";
import { DocumentReviewControls } from "./DocumentReviewControls";

type Props = {
  documentId: string; canReview: boolean; busy: boolean; status: string;
  disabled?: boolean; requiresReferenceDate?: boolean;
  onUpload: (file: File, referenceDate?: string) => Promise<unknown>;
  onReview: (status: "VALIDADO" | "REJEITADO" | "NAO_POSSUI", reason?: string) => Promise<unknown>;
  onDispense: (reason: string) => Promise<unknown>;
};

const RESOLVED_LABELS: Record<string, string> = {
  DISPENSADO: "Documento dispensado",
  VALIDADO: "Documento validado",
  NAO_POSSUI: "Não possui documento",
};

export function DocumentActions({
  canReview, busy, status, disabled, requiresReferenceDate = false, onUpload, onReview, onDispense,
}: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const referenceDateId = useId();
  const [reason, setReason] = useState("");
  const [showDispense, setShowDispense] = useState(false);
  const [dispenseReason, setDispenseReason] = useState("");
  const [referenceDate, setReferenceDate] = useState("");

  const upload = async (file?: File) => {
    if (!file) return;
    if (requiresReferenceDate && !referenceDate) { toast.error("Informe a data-base antes de anexar o arquivo."); return; }
    try { await onUpload(file, requiresReferenceDate ? referenceDate : undefined); setReferenceDate(""); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Erro ao enviar arquivo."); }
    finally { if (fileRef.current) fileRef.current.value = ""; }
  };

  const dispensarDocumento = async () => {
    if (dispenseReason.trim().length < 3) return;
    try { await onDispense(dispenseReason.trim()); } catch { return; }
    setShowDispense(false); setDispenseReason("");
  };

  const resolvedLabel = RESOLVED_LABELS[status] ?? "";
  const isResolved = Boolean(resolvedLabel);
  const uploadBlocked = busy || disabled || (requiresReferenceDate && !referenceDate);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center justify-end gap-2">
        {isResolved ? (
          <span className="text-sm font-medium text-status-neutral-text">{resolvedLabel}</span>
        ) : (
          <>
            <input type="file" ref={fileRef} accept=".pdf,.jpg,.jpeg,.png,.webp,.xlsx" className="hidden" onChange={event => upload(event.target.files?.[0])} />
            {requiresReferenceDate && (
              <label htmlFor={referenceDateId} className="flex items-center gap-1.5 text-xs text-lucathi-gray">
                Data-base
                <Input id={referenceDateId} type="date" value={referenceDate} max={hoje()} onChange={event => setReferenceDate(event.target.value)} disabled={busy || disabled} className="h-8 w-auto px-2 text-xs" />
              </label>
            )}
            <Button size="sm" variant="outline" disabled={uploadBlocked} onClick={() => fileRef.current?.click()}>
              <Upload className="mr-1 size-3" /> Enviar Versão
            </Button>
          </>
        )}
        {canReview && !isResolved && (
          <DocumentReviewControls
            busy={busy} disabled={disabled} needsValidation={status === "RECEBIDO_EM_ANALISE"}
            reason={reason} setReason={setReason} onReview={onReview}
            onToggleDispense={() => setShowDispense(!showDispense)}
          />
        )}
      </div>
      {canReview && showDispense && !isResolved && (
        <DocumentDispenseForm
          dispenseReason={dispenseReason} setDispenseReason={setDispenseReason} busy={busy} disabled={disabled}
          onConfirm={() => void dispensarDocumento()}
          onCancel={() => { setShowDispense(false); setDispenseReason(""); }}
        />
      )}
    </div>
  );
}
