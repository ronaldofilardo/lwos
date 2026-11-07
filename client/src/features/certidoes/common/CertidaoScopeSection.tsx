import { BadgeCheck } from "lucide-react";
import { certidaoScopeLabels, type CertidaoScope, type CertidaoStatus } from "../types";
import { CertidaoRowItem } from "./CertidaoRowItem";

interface CertidaoRow {
  id: string;
  scope: CertidaoScope;
  type: string;
  status: CertidaoStatus;
  validUntil: string | null;
  documentId: string | null;
  subjectName: string | null;
  documentCurrentVersion: number;
};

interface CertidaoScopeSectionProps {
  scope: CertidaoScope;
  rows: CertidaoRow[];
  canEdit: boolean;
  canUpload: boolean;
  busy: boolean;
  onStatusChange: (certidaoId: string, status: CertidaoStatus, validUntil?: string) => void;
  onUpload: (documentId: string, file: File) => void;
}

export function CertidaoScopeSection({
  scope,
  rows,
  canEdit,
  canUpload,
  busy,
  onStatusChange,
  onUpload,
}: CertidaoScopeSectionProps) {
  const resolved = rows.filter(
    row =>
      row.status === "NEGATIVA" ||
      row.status === "POSITIVA_COM_EFEITOS_DE_NEGATIVA" ||
      row.status === "SOMENTE_FISICA"
  ).length;

  const grouped = rows.reduce((acc, row) => {
    const key = row.subjectName ?? "Registro não vinculado";
    if (!acc[key]) acc[key] = [];
    acc[key].push(row);
    return acc;
  }, {} as Record<string, typeof rows>);

  return (
    <div key={scope} className="rounded-2xl border border-lucathi-line/80 bg-lucathi-mist/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BadgeCheck className="size-4 text-lucathi-navy" />
          <p className="text-sm font-semibold text-lucathi-navy">{certidaoScopeLabels[scope]}</p>
        </div>
        <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-lucathi-navy">
          {resolved}/{rows.length} regulares
        </span>
      </div>

      <div className="mt-3 space-y-4">
        {Object.entries(grouped).map(([subjectName, items]) => (
          <div key={subjectName} className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-lucathi-gray px-1 pb-1">
              {subjectName}
            </h4>
            {(items ?? []).map(row => (
              <CertidaoRowItem
                key={row.id}
                row={row}
                canEdit={canEdit}
                canUpload={canUpload}
                busy={busy}
                onStatusChange={onStatusChange}
                onUpload={onUpload}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}