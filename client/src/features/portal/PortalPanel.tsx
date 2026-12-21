import { Copy, Link2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { formatTimestampDateBR } from "@shared/validation/datas";
import { Permission, userHasPermission } from "@shared/domain/permissions";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";

export function PortalPanel({ familyId }: { familyId: string }) {
  const { user } = useAuth();
  const canCreate = userHasPermission(user, Permission.PORTAL_CREATE_LINK);
  const canList = userHasPermission(user, Permission.PORTAL_LIST_LINKS);
  const canRevoke = userHasPermission(user, Permission.PORTAL_REVOKE_LINK);
  const [url, setUrl] = useState("");
  const trpcUtils = trpc.useUtils();

  const create = trpc.portal.createLink.useMutation({
    onSuccess: result => {
      setUrl(result.url);
      trpcUtils.portal.listLinks.invalidate({ familyId });
      toast.success("Link gerado. Envie-o externamente ao cliente.");
    },
    onError: error => toast.error(errorMessage(error)),
  });
  const linksQuery = trpc.portal.listLinks.useQuery({ familyId }, { enabled: canList });
  const revoke = trpc.portal.revokeLink.useMutation({
    onSuccess: () => {
      trpcUtils.portal.listLinks.invalidate({ familyId });
      toast.success("Link revogado.");
    },
    onError: error => toast.error(errorMessage(error)),
  });
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copiado.");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  };

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6">
      <div className="flex items-center gap-3">
        <Link2 className="size-5 text-lucathi-navy" />
        <div>
          <h2 className="font-display text-2xl text-lucathi-navy">Portal do cliente</h2>
          <p className="text-sm text-lucathi-gray">O sistema gera; o SOCIO envia por canal externo.</p>
        </div>
      </div>
      {canCreate && (
        <Button className="mt-4" disabled={create.isPending} onClick={() => create.mutate({ familyId, origin: window.location.origin })}>
          Gerar link de acesso
        </Button>
      )}
      {url && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-lucathi-mist p-3">
          <p className="truncate text-xs">{url}</p>
          <Button size="icon" variant="outline" onClick={copyLink} aria-label="Copiar link">
            <Copy className="size-4" />
          </Button>
        </div>
      )}
      <div className="mt-4 space-y-2">
        {linksQuery.isError && <p className="text-xs text-status-danger-text">{errorMessage(linksQuery.error)}</p>}
        {linksQuery.data?.map(link => (
          <div key={link.id} className="flex items-center justify-between rounded-lg bg-lucathi-mist px-3 py-2 text-xs">
            <span>{link.revokedAt ? "Revogado" : `Expira em ${formatTimestampDateBR(link.expiresAt)}`}</span>
            {!link.revokedAt && canRevoke && (
              <Button size="sm" variant="ghost" disabled={revoke.isPending} onClick={() => revoke.mutate({ linkId: link.id })}>
                <X className="mr-1 size-3" />Revogar
              </Button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
