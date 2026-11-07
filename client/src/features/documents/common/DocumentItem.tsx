import { FileStack, ChevronDown } from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "@/components/lucathi/StatusBadge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { certidaoStatusLabels, certidaoStatusValues } from "@/features/certidoes/types";
import { formatDateOnlyBR } from "@shared/validation/datas";
import { requiresReferenceDate } from "@shared/domain/balance-documents";
import { DocumentActions } from "./DocumentActions";
import { DocumentVersionHistory } from "./DocumentVersionHistory";
import { isResolvedStatus } from "./groupDocuments";

interface DocumentItemProps {
  document: any;
  groupKey: string;
  certidaoByDocumentId: Map<string, any>;
  people: any[];
  canReviewFlag: boolean;
  canEditFlag: boolean;
  sameAddressState: Record<string, boolean>;
  setSameAddressState: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  showReviewModal: boolean;
  setShowReviewModal: (show: boolean) => void;
  reviewModalReason: string;
  setReviewModalReason: (reason: string) => void;
  updateCertidao: any;
  actions: any;
}

export function DocumentItem({
  document,
  groupKey,
  certidaoByDocumentId,
  people,
  canReviewFlag,
  canEditFlag,
  sameAddressState,
  setSameAddressState,
  showReviewModal,
  setShowReviewModal,
  reviewModalReason,
  setReviewModalReason,
  updateCertidao,
  actions,
}: DocumentItemProps) {
  const person = people.find(p => p.id === document.entityId);
  const isSingleSon = person?.vinculo === "FILHO" && person?.civilStatus === "SOLTEIRO";
  const isAddressDoc = document.category === "Comprovante de endereço";
  const certidao = certidaoByDocumentId.get(document.id);

  return (
    <div key={document.id} className="rounded-xl border border-lucathi-line bg-white p-4 transition-all">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-lucathi-navy">{document.category}</p>
          {isSingleSon && isAddressDoc && (
            <div className="mt-1 flex items-center" onClick={e => e.stopPropagation()}>
              <input
                type="checkbox"
                id={`sameAddress_${document.id}`}
                checked={!!sameAddressState[document.id]}
                onChange={e => {
                  setSameAddressState(prev => ({ ...prev, [document.id]: e.target.checked }));
                }}
                className="rounded border-lucathi-line"
              />
              <label htmlFor={`sameAddress_${document.id}`} className="text-xs text-lucathi-gray ml-2">
                Mesmo endereço do titular
              </label>
            </div>
          )}
          <p className="text-xs text-lucathi-gray">
            Versão atual: {document.currentVersion ? `v${document.currentVersion}` : "não enviada"}
          </p>
        </div>
        <StatusBadge status={document.status} />
      </div>

      {certidao ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-2" onClick={e => e.stopPropagation()}>
          <span className="text-xs text-lucathi-gray">Situação da certidão:</span>
          {canReviewFlag ? (
            <>
              <select
                value={certidao.status}
                onChange={e => updateCertidao.mutate({ certidaoId: certidao.id, status: e.target.value }) as any}
                className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                aria-label="Situação da certidão"
              >
                {certidaoStatusValues.map(status => (
                  <option key={status} value={status}>{certidaoStatusLabels[status]}</option>
                ))}
              </select>
              <input
                type="date"
                value={certidao.validUntil ?? ""}
                onChange={e => updateCertidao.mutate({ certidaoId: certidao.id, validUntil: e.target.value }) as any}
                className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                aria-label="Validade da certidão"
              />
            </>
          ) : (
            <span className="text-xs font-semibold text-lucathi-navy">
              {certidaoStatusLabels[certidao.status as keyof typeof certidaoStatusLabels] ?? certidao.status}
              {certidao.validUntil ? ` · válida até ${new Date(certidao.validUntil).toLocaleDateString("pt-BR")}` : ""}
            </span>
          )}
        </div>
      ) : null}

      {document.status === "DISPENSADO" && document.dispensationReason ? (
        <div className="mt-2.5 rounded-lg border border-status-neutral-border bg-status-neutral-bg/80 p-2.5 text-xs text-status-neutral-text">
          <span className="font-semibold">Dispensa formalizada por Sócio:</span> {document.dispensationReason}
          {document.dispensedAt ? ` em ${new Date(document.dispensedAt).toLocaleDateString("pt-BR")}` : ""}
        </div>
      ) : null}

      {document.status === "REJEITADO" && document.rejectionReason ? (
        <div className="mt-2.5 rounded-lg border border-status-danger-border bg-status-danger-bg p-2.5 text-xs text-status-danger-text">
          <span className="font-semibold">Motivo da Rejeição:</span> {document.rejectionReason}
        </div>
      ) : null}

      {document.status === "REJEITADO" && canEditFlag && (
        <button
          onClick={e => { e.stopPropagation(); setShowReviewModal(true); }}
          className="mt-2 text-sm text-status-info-text underline cursor-pointer hover:text-status-info-text/80"
        >
          Solicitar novo documento
        </button>
      )}

      {requiresReferenceDate(document) ? (
        <p className="mt-2 text-xs text-lucathi-gray">
          Data-base: {document.referenceDate ? formatDateOnlyBR(document.referenceDate) : "não informada"}
        </p>
      ) : null}

      <div className="mt-3">
        <DocumentActions
          documentId={document.id}
          requiresReferenceDate={requiresReferenceDate(document)}
          canReview={canReviewFlag}
          disabled={sameAddressState[document.id]}
          busy={actions.uploading || actions.reviewing || actions.dispensing}
          status={document.status}
          onUpload={(file, referenceDate) => actions.upload(document.id, file, referenceDate)}
          onReview={(status, reason) => actions.review(document.id, status, reason)}
          onDispense={reason => actions.dispense(document.id, reason)}
        />
      </div>

      <DocumentVersionHistory
        documentId={document.id}
        currentVersion={document.currentVersion || undefined}
        documentStatus={document.status}
      />
    </div>
  );
}