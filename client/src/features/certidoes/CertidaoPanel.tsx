import { RefreshCw, Stamp } from "lucide-react";
import { toast } from "sonner";
import { Permission, userHasPermission } from "@shared/domain/permissions";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { readAsBase64 } from "@/lib/file";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { CertidaoSectionList, type CertidaoRow } from "./CertidaoSectionList";
import { UploadProgress } from "./common/UploadProgress";

export function CertidaoPanel({ familyId, readOnly = false }: { familyId: string; readOnly?: boolean }) {
  const { user } = useAuth();
  const trpcUtils = trpc.useUtils();
  const canGenerate = userHasPermission(user, Permission.CERTIDAO_GENERATE);
  const canUpdateStatus = userHasPermission(user, Permission.CERTIDAO_UPDATE_STATUS);
  const listQuery = trpc.certidoes.list.useQuery({ familyId });
  const refreshAll = () => {
    trpcUtils.certidoes.list.invalidate({ familyId });
    trpcUtils.certidoes.summary.invalidate({ familyId });
    trpcUtils.documents.list.invalidate({ familyId });
  };
  const onError = (error: Parameters<typeof errorMessage>[0]) => toast.error(errorMessage(error));
  const generate = trpc.certidoes.generate.useMutation({
    onSuccess: result => {
      refreshAll();
      toast.success(result.created > 0 ? `${result.created} certidão(ões) gerada(s).` : "Todas as certidões já estavam geradas.");
    },
    onError,
  });
  const updateStatus = trpc.certidoes.updateStatus.useMutation({
    onSuccess: () => { refreshAll(); toast.success("Certidão atualizada pelo sócio."); },
    onError,
  });
  const upload = trpc.documents.uploadVersion.useMutation({
    onSuccess: () => { refreshAll(); toast.success("Arquivo da certidão enviado."); },
    onError,
  });
  const uploadFile = (documentId: string, file: File) => {
    void (async () => {
      try {
        const base64Data = await readAsBase64(file);
        await upload.mutateAsync({ documentId, fileName: file.name, mimeType: file.type, base64Data });
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "Falha ao enviar o arquivo.");
      }
    })();
  };

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
            <Stamp className="size-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl text-lucathi-navy">Certidões &amp; CNDs</h2>
            <p className="text-sm text-lucathi-gray">
              Membros da família e holdings. Status e validade alterados apenas pelo SOCIO; arquivo anexado por versão.
            </p>
          </div>
        </div>
        {canGenerate && (
          <Button variant="outline" size="sm" disabled={generate.isPending} onClick={() => generate.mutate({ familyId })}>
            <RefreshCw className="mr-1.5 size-4" /> Gerar certidões
          </Button>
        )}
      </div>
      <div className="mt-5">
        {listQuery.isError ? (
          <p className="text-sm text-status-danger-text">{errorMessage(listQuery.error)}</p>
        ) : (
          <CertidaoSectionList
            rows={(listQuery.data ?? []) as CertidaoRow[]}
            isLoading={listQuery.isLoading}
            canUpdateStatus={canUpdateStatus}
            canUpload={!readOnly}
            busy={updateStatus.isPending || upload.isPending}
            onStatusChange={(certidaoId, status, validUntil) => updateStatus.mutate({ certidaoId, status, validUntil })}
            onUpload={uploadFile}
          />
        )}
      </div>
      <UploadProgress isPending={upload.isPending} />
    </section>
  );
}
