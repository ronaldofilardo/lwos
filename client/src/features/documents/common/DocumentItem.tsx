import { StatusBadge } from "@/components/lucathi/StatusBadge";
import { formatDateOnlyBR, formatTimestampDateBR } from "@shared/validation/datas";
import { requiresReferenceDate } from "@shared/domain/balance-documents";
import { CertidaoInlineStatus, type CertidaoRecord } from "./CertidaoInlineStatus";
import { DocumentActions } from "./DocumentActions";
import { DocumentVersionHistory } from "./DocumentVersionHistory";

type DocRecord = {
  id: string; entityId: string; category: string; status: string;
  currentVersion: number; referenceDate?: string | null;
  dispensationReason?: string | null; dispensedAt?: string | Date | null;
  rejectionReason?: string | null;
};
type PersonSummary = { id: string; vinculo?: string | null; civilStatus?: string | null };

interface DocumentItemProps {
  document: DocRecord; groupKey: string;
  certidaoByDocumentId: Map<string, CertidaoRecord>; people: PersonSummary[];
  canReviewFlag: boolean; canEditFlag: boolean;
  sameAddressState: Record<string, boolean>;
  setSameAddressState: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  showReviewModal: boolean; setShowReviewModal: (show: boolean) => void;
  reviewModalReason: string; setReviewModalReason: (reason: string) => void;
  updateCertidao: { mutate: (input: { certidaoId: string; status?: string; validUntil?: string }) => void };
  actions: {
    uploading: boolean; reviewing: boolean; dispensing: boolean;
    upload: (documentId: string, file: File, referenceDate?: string) => void;
    review: (documentId: string, status: string, reason?: string) => void;
    dispense: (documentId: string, reason: string) => void;
  };
}

function DocumentStatusNotes({ doc, canEditFlag, onRequestNew }: { doc: DocRecord; canEditFlag: boolean; onRequestNew: () => void }) {
  return (
    <>
      {doc.status === "DISPENSADO" && doc.dispensationReason && (
        <div className="mt-2.5 rounded-lg border border-status-neutral-border bg-status-neutral-bg/80 p-2.5 text-xs text-status-neutral-text">
          <span className="font-semibold">Dispensa formalizada por Sócio:</span> {doc.dispensationReason}
          {doc.dispensedAt ? ` em ${formatTimestampDateBR(doc.dispensedAt)}` : ""}
        </div>
      )}
      {doc.status === "REJEITADO" && doc.rejectionReason && (
        <div className="mt-2.5 rounded-lg border border-status-danger-border bg-status-danger-bg p-2.5 text-xs text-status-danger-text">
          <span className="font-semibold">Motivo da Rejeição:</span> {doc.rejectionReason}
        </div>
      )}
      {doc.status === "REJEITADO" && canEditFlag && (
        <button type="button" onClick={onRequestNew} className="mt-2 cursor-pointer text-sm text-status-info-text underline hover:text-status-info-text/80">
          Solicitar novo documento
        </button>
      )}
    </>
  );
}

export function DocumentItem({
  document: doc, certidaoByDocumentId, people, canReviewFlag, canEditFlag,
  sameAddressState, setSameAddressState, setShowReviewModal, updateCertidao, actions,
}: DocumentItemProps) {
  const person = people.find(entry => entry.id === doc.entityId);
  const showSameAddress = person?.vinculo === "FILHO" && person?.civilStatus === "SOLTEIRO" && doc.category === "Comprovante de endereço";
  const certidao = certidaoByDocumentId.get(doc.id);
  const needsRef = requiresReferenceDate(doc);

  return (
    <div className="rounded-xl border border-lucathi-line bg-card p-4 transition-all">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-lucathi-navy">{doc.category}</p>
          {showSameAddress && (
            <div className="mt-1 flex items-center">
              <input type="checkbox" id={`sameAddress_${doc.id}`} checked={Boolean(sameAddressState[doc.id])} onChange={event => setSameAddressState(prev => ({ ...prev, [doc.id]: event.target.checked }))} className="rounded border-lucathi-line" />
              <label htmlFor={`sameAddress_${doc.id}`} className="ml-2 text-xs text-lucathi-gray">Mesmo endereço do titular</label>
            </div>
          )}
          <p className="text-xs text-lucathi-gray">Versão atual: {doc.currentVersion ? `v${doc.currentVersion}` : "não enviada"}</p>
        </div>
        <StatusBadge status={doc.status} />
      </div>
      {certidao && (
        <div className="mt-2.5 flex flex-wrap items-center gap-2">
          <span className="text-xs text-lucathi-gray">Situação da certidão:</span>
          <CertidaoInlineStatus certidao={certidao} canReviewFlag={canReviewFlag} updateCertidao={updateCertidao} />
        </div>
      )}
      <DocumentStatusNotes doc={doc} canEditFlag={canEditFlag} onRequestNew={() => setShowReviewModal(true)} />
      {needsRef && <p className="mt-2 text-xs text-lucathi-gray">Data-base: {doc.referenceDate ? formatDateOnlyBR(doc.referenceDate) : "não informada"}</p>}
      <div className="mt-3">
        <DocumentActions
          documentId={doc.id} requiresReferenceDate={needsRef} canReview={canReviewFlag}
          disabled={sameAddressState[doc.id]} busy={actions.uploading || actions.reviewing || actions.dispensing}
          status={doc.status} onUpload={async (file, refDate) => { await actions.upload(doc.id, file, refDate); }}
          onReview={async (status, reason) => { await actions.review(doc.id, status, reason); }}
          onDispense={async reason => { await actions.dispense(doc.id, reason); }}
        />
      </div>
      <DocumentVersionHistory documentId={doc.id} currentVersion={doc.currentVersion || undefined} documentStatus={doc.status} />
    </div>
  );
}
