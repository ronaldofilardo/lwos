import { certidaoStatusLabels, certidaoStatusValues } from "@/features/certidoes/types";
import { formatDateOnlyBR } from "@shared/validation/datas";

export type CertidaoRecord = { id: string; status: string; validUntil: string | null };

export function CertidaoInlineStatus({ certidao, canReviewFlag, updateCertidao }: {
  certidao: CertidaoRecord;
  canReviewFlag: boolean;
  updateCertidao: { mutate: (input: { certidaoId: string; status?: string; validUntil?: string }) => void };
}) {
  if (!canReviewFlag) {
    const label = certidaoStatusLabels[certidao.status as keyof typeof certidaoStatusLabels] ?? certidao.status;
    return (
      <span className="text-xs font-semibold text-lucathi-navy">
        {label}{certidao.validUntil ? ` · válida até ${formatDateOnlyBR(certidao.validUntil)}` : ""}
      </span>
    );
  }
  return (
    <>
      <select
        value={certidao.status}
        onChange={event => updateCertidao.mutate({ certidaoId: certidao.id, status: event.target.value })}
        className="h-8 rounded-md border border-input bg-background px-2 text-xs"
        aria-label="Situação da certidão"
      >
        {certidaoStatusValues.map(status => <option key={status} value={status}>{certidaoStatusLabels[status]}</option>)}
      </select>
      <input
        type="date" value={certidao.validUntil ?? ""}
        onChange={event => updateCertidao.mutate({ certidaoId: certidao.id, validUntil: event.target.value })}
        className="h-8 rounded-md border border-input bg-background px-2 text-xs"
        aria-label="Validade da certidão"
      />
    </>
  );
}
