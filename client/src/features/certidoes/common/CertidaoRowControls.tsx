import { useRef } from "react";
import { FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  certidaoStatusLabels,
  certidaoStatusValues,
  type CertidaoStatus,
} from "../types";

interface CertidaoRowControlsProps {
  status: CertidaoStatus;
  validUntil: string;
  canEdit: boolean;
  canUpload: boolean;
  documentId: string | null;
  documentCurrentVersion: number;
  busy: boolean;
  onSelectStatus: (next: CertidaoStatus) => void;
  onChangeValidUntil: (next: string) => void;
  onBlurValidUntil: () => void;
  onUpload: (documentId: string, file: File) => void;
}

export function CertidaoRowControls({
  status,
  validUntil,
  canEdit,
  canUpload,
  documentId,
  documentCurrentVersion,
  busy,
  onSelectStatus,
  onChangeValidUntil,
  onBlurValidUntil,
  onUpload,
}: CertidaoRowControlsProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      {canEdit ? (
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={status}
            onChange={event => onSelectStatus(event.target.value as CertidaoStatus)}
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
          <Input
            type="date"
            value={validUntil}
            onChange={event => onChangeValidUntil(event.target.value)}
            onBlur={onBlurValidUntil}
            disabled={busy}
            className="h-8 w-auto bg-background px-2 text-xs"
            aria-label="Validade da certidão"
          />
        </div>
      ) : null}

      <div className="ml-auto flex items-center gap-2">
        <span className="text-xs text-lucathi-gray">
          {documentCurrentVersion ? `v${documentCurrentVersion}` : "sem arquivo"}
        </span>
        {canUpload && documentId ? (
          <Button
            size="sm"
            variant="outline"
            className="h-8 px-2 text-xs"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
          >
            <FileUp className="mr-1 size-3.5" />
            {documentCurrentVersion ? "Substituir" : "Anexar"}
          </Button>
        ) : null}
        <input
          ref={inputRef}
          type="file"
          className="hidden"
          accept=".pdf,.png,.jpg,.jpeg,.webp,.xlsx"
          onChange={event => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file && documentId) onUpload(documentId, file);
          }}
        />
      </div>
    </>
  );
}
