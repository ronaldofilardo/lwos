import { useEffect, useRef, useState } from "react";
import {
  certidaoStatusLabels,
  certidaoStatusStyles,
  certidaoTypeLabels,
  type CertidaoScope,
  type CertidaoStatus,
} from "../types";
import { CertidaoRowControls } from "./CertidaoRowControls";

function isExpired(validUntil: string | null) {
  if (!validUntil) return false;
  const [year, month, day] = validUntil.split("-").map(Number);
  if (!year || !month || !day) return false;
  const today = new Date();
  return new Date(year, month - 1, day).getTime() < today.setHours(0, 0, 0, 0);
}

interface CertidaoRowItemProps {
  row: {
    id: string;
    scope: CertidaoScope;
    type: string;
    status: CertidaoStatus;
    validUntil: string | null;
    documentId: string | null;
    subjectName: string | null;
    documentCurrentVersion: number;
  };
  canEdit: boolean;
  canUpload: boolean;
  onStatusChange: (certidaoId: string, status: CertidaoStatus, validUntil?: string) => void;
  onUpload: (documentId: string, file: File) => void;
  busy: boolean;
}

export function CertidaoRowItem({
  row,
  canEdit,
  canUpload,
  onStatusChange,
  onUpload,
  busy,
}: CertidaoRowItemProps) {
  const [status, setStatus] = useState<CertidaoStatus>(row.status);
  const [validUntil, setValidUntil] = useState(row.validUntil ?? "");
  const isDirtyRef = useRef(false);

  useEffect(() => {
    isDirtyRef.current = false;
    setStatus(row.status);
    setValidUntil(row.validUntil ?? "");
  }, [row.id]);

  useEffect(() => {
    if (isDirtyRef.current) return;
    setStatus(row.status);
    setValidUntil(row.validUntil ?? "");
  }, [row.status, row.validUntil]);

  const commit = (nextStatus: CertidaoStatus, nextValidUntil: string) => {
    isDirtyRef.current = false;
    if (nextStatus === row.status && nextValidUntil === (row.validUntil ?? "")) return;
    onStatusChange(row.id, nextStatus, nextValidUntil);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-lucathi-line bg-card px-3 py-2.5">
      <div className="min-w-40 flex-1">
        <p className="text-sm font-semibold text-lucathi-navy">
          {certidaoTypeLabels[row.type as keyof typeof certidaoTypeLabels] ?? row.type}
        </p>
      </div>
      <span className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${certidaoStatusStyles[row.status]}`}>
        {certidaoStatusLabels[row.status]}
      </span>
      {isExpired(row.validUntil) ? (
        <span className="rounded-full border border-status-danger-border bg-status-danger-bg px-2.5 py-1 text-xs font-semibold text-status-danger-text">
          Vencida
        </span>
      ) : null}
      <CertidaoRowControls
        status={status}
        validUntil={validUntil}
        canEdit={canEdit}
        canUpload={canUpload}
        documentId={row.documentId}
        documentCurrentVersion={row.documentCurrentVersion}
        busy={busy}
        onSelectStatus={next => {
          setStatus(next);
          commit(next, validUntil);
        }}
        onChangeValidUntil={next => {
          isDirtyRef.current = true;
          setValidUntil(next);
        }}
        onBlurValidUntil={() => commit(status, validUntil)}
        onUpload={onUpload}
      />
    </div>
  );
}
