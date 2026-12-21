import { CertidaoScopeSection } from "./common/CertidaoScopeSection";
import { certidaoTypeValues, type CertidaoScope, type CertidaoStatus } from "./types";

export type CertidaoRow = {
  id: string;
  scope: CertidaoScope;
  type: string;
  status: CertidaoStatus;
  validUntil: string | null;
  documentId: string | null;
  subjectName: string | null;
  documentCurrentVersion: number;
};

type CertidaoSectionListProps = {
  rows: CertidaoRow[];
  isLoading: boolean;
  canUpdateStatus: boolean;
  canUpload: boolean;
  busy: boolean;
  onStatusChange: (certidaoId: string, status: CertidaoStatus, validUntil?: string) => void;
  onUpload: (documentId: string, file: File) => void;
};

const SCOPES: CertidaoScope[] = ["PESSOA", "SOCIEDADE"];

export function CertidaoSectionList({
  rows, isLoading, canUpdateStatus, canUpload, busy, onStatusChange, onUpload,
}: CertidaoSectionListProps) {
  if (isLoading) return <p className="text-sm text-lucathi-gray">Carregando certidões…</p>;
  if (!rows.length) {
    return (
      <p className="text-sm text-lucathi-gray">
        Nenhuma certidão gerada. Cadastre membros/sociedades e clique em &ldquo;Gerar certidões&rdquo;.
      </p>
    );
  }
  return (
    <div className="space-y-5">
      {SCOPES.map(scope => {
        const scopedRows = rows.filter(row => row.scope === scope);
        if (!scopedRows.length) return null;
        return (
          <CertidaoScopeSection
            key={scope}
            scope={scope}
            rows={scopedRows}
            canEdit={canUpdateStatus}
            canUpload={canUpload}
            busy={busy}
            onStatusChange={onStatusChange}
            onUpload={onUpload}
          />
        );
      })}
      <p className="text-xs text-lucathi-gray">
        Matriz: {certidaoTypeValues.length} tipos por membro/holding · inclui CNAT, CNDT e certidão de protestos.
      </p>
    </div>
  );
}
