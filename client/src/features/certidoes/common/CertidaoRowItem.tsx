import { useRef, useState, useEffect } from "react";
import { BadgeCheck, FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { readAsBase64 } from "@/lib/file";
import { toast } from "sonner";
import {
  certidaoScopeLabels,
  certidaoStatusLabels,
  certidaoStatusStyles,
  certidaoStatusValues,
  certidaoTypeLabels,
  type CertidaoStatus,
  type CertidaoScope,
} from "../types";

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
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setStatus(row.status);
    setValidUntil(row.validUntil ?? "");
  }, [row.status, row.validUntil]);

  const commit = (nextStatus: CertidaoStatus, nextValidUntil: string) => {
    if (nextStatus === row.status && nextValidUntil === (row.validUntil ?? "")) return;
    onStatusChange(row.id, nextStatus, nextValidUntil);
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-lucathi-line bg-white px-3 py-2.5">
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

      {canEdit ? (
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={e => {
              const next = e.target.value as CertidaoStatus;
              setStatus(next);
              commit(next, validUntil);
            }}
            disabled={busy}
            className="h-8 rounded-md border border-input bg-background px-2 text-xs"
            aria-label="Status da certidão"
          >
            {certidaoStatusValues.map(value => (
              <option key={value} value={value}>
                {certidaoStatusLabels[value]}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={validUntil}
            onChange={e => setValidUntil(e.target.value)}
            onBlur={() => commit(status, validUntil)}
            disabled={busy}
            className="h-8 rounded-md border border-input bg-background px-2 text-xs"
            aria-label="Validade da certidão"
          />
        </div>
      ) : null}

      <div className="ml-auto flex items-center gap-2">
        <span className="text-xs text-lucathi-gray">
          {row.documentCurrentVersion ? `v${row.documentCurrentVersion}` : "sem arquivo"}
        </span>
        {canUpload && row.documentId ? (
          <Button
            size="sm"
            variant="outline"
            className="h-8 px-2 text-xs"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            <FileUp className="mr-1 size-3.5" />
            {row.documentCurrentVersion ? "Substituir" : "Anexar"}
          </Button>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg,.webp,.xlsx"
          onChange={e => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file && row.documentId) onUpload(row.documentId, file);
          }}
        />
      </div>
    </div>
  );
}