import { RefreshCw, Stamp } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { canEdit, canManage } from "@shared/domain/permissions";
import { readAsBase64 } from "@/lib/file";
import { CertidaoScopeSection } from "./common/CertidaoScopeSection";
import { UploadProgress } from "./common/UploadProgress";
import {
  certidaoScopeLabels,
  certidaoStatusLabels,
  certidaoStatusValues,
  certidaoTypeLabels,
  certidaoTypeValues,
  type CertidaoScope,
  type CertidaoStatus,
} from "./types";

type CertidaoRow = {
  id: string;
  scope: CertidaoScope;
  type: string;
  status: CertidaoStatus;
  validUntil: string | null;
  documentId: string | null;
  subjectName: string | null;
  documentCurrentVersion: number;
};

export function CertidaoPanel({
  familyId,
  readOnly = false,
}: {
  familyId: string;
  readOnly?: boolean;
}) {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  const canEditFlag = canEdit(user?.role);
  const canManageFlag = canManage(user?.role);

  const list = trpc.certidoes.list.useQuery({ familyId });

  const refresh = () => {
    utils.certidoes.list.invalidate({ familyId });
    utils.certidoes.summary.invalidate({ familyId });
    utils.documents.list.invalidate({ familyId });
  };

  const generate = trpc.certidoes.generate.useMutation({
    onSuccess: result => {
      refresh();
      toast.success(
        result.created > 0
          ? `${result.created} certidão(ões) gerada(s).`
          : "Todas as certidões já estavam geradas."
      );
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const updateStatus = trpc.certidoes.updateStatus.useMutation({
    onSuccess: () => {
      refresh();
      toast.success("Certidão atualizada pelo sócio.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const upload = trpc.documents.uploadVersion.useMutation({
    onSuccess: () => {
      refresh();
      toast.success("Arquivo da certidão enviado.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const rows = (list.data ?? []) as CertidaoRow[];
  const scopes: CertidaoScope[] = ["PESSOA", "SOCIEDADE"];

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
            <Stamp className="size-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl text-lucathi-navy">Certidões & CNDs</h2>
            <p className="text-sm text-lucathi-gray">
              Membros da família e holdings. Status e validade alterados apenas
              pelo SOCIO; arquivo anexado por versão.
            </p>
          </div>
        </div>
        {canManageFlag ? (
          <Button variant="outline" size="sm" disabled={generate.isPending} onClick={() => generate.mutate({ familyId })}>
            <RefreshCw className="mr-1.5 size-4" /> Gerar certidões
          </Button>
        ) : null}
      </div>

      <div className="mt-5 space-y-5">
        {list.isLoading ? <p className="text-sm text-lucathi-gray">Carregando certidões…</p> : null}

        {!list.isLoading && !rows.length ? (
          <p className="text-sm text-lucathi-gray">
            Nenhuma certidão gerada. Cadastre membros/sociedades e clique em
            “Gerar certidões”.
          </p>
        ) : null}

        {scopes.map(scope => {
          const scoped = (rows ?? []).filter(row => row.scope === scope);
          if (!scoped.length) return null;
          return (
            <CertidaoScopeSection
              key={scope}
              scope={scope}
              rows={scoped}
              canEdit={canEditFlag}
              canUpload={!readOnly}
              busy={updateStatus.isPending || upload.isPending}
              onStatusChange={(certidaoId, status, validUntil) =>
                updateStatus.mutate({ certidaoId, status, validUntil })
              }
              onUpload={(documentId, file) => {
                void (async () => {
                  try {
                    const base64Data = await readAsBase64(file);
                    await upload.mutateAsync({
                      documentId,
                      fileName: file.name,
                      mimeType: file.type,
                      base64Data,
                    });
                  } catch (error) {
                    toast.error(
                      error instanceof Error
                        ? error.message
                        : "Falha ao enviar o arquivo."
                    );
                  }
                })();
              }}
            />
          );
        })}

        {(rows ?? []).length ? (
          <p className="text-xs text-lucathi-gray">
            Matriz: {certidaoTypeValues.length} tipos por membro/holding ·
            inclui CNAT, CNDT e certidão de protestos.
          </p>
        ) : null}
      </div>

      <UploadProgress isPending={upload.isPending} />
    </section>
  );
}