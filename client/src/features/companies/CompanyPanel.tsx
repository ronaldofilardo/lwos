import { useState } from "react";
import { Building2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { useProjectAlerts } from "@/features/alerts/useProjectAlerts";
import { CompanyDetailsModal } from "./CompanyDetailsModal";
import { CompanyListCard } from "./CompanyListCard";
import { DeleteCompanyConfirmDialog } from "./common/DeleteCompanyConfirmDialog";
import { CreateCompanyDialog } from "./common/CreateCompanyDialog";

type RemovingCompany = { id: string; legalName: string; propertyCount: number };

export function CompanyPanel({ familyId }: { familyId: string }) {
  const trpcUtils = trpc.useUtils();
  const peopleQuery = trpc.people.list.useQuery({ familyId });
  const companiesQuery = trpc.companies.list.useQuery({ familyId });
  const { bySubject, loading: alertsLoading } = useProjectAlerts(familyId);
  const [detailsCompanyId, setDetailsCompanyId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [removingCompany, setRemovingCompany] = useState<RemovingCompany | null>(null);

  const removeCompany = trpc.companies.remove.useMutation({
    onSuccess: () => {
      trpcUtils.companies.list.invalidate({ familyId });
      setRemovingCompany(null);
      toast.success("Sociedade excluída.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  const companyRows = companiesQuery.data ?? [];

  return (
    <section className="space-y-6 rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
            <Building2 className="size-5" />
          </div>
          <h2 className="font-display text-2xl text-lucathi-navy">Sociedades</h2>
        </div>
        <Button variant="outline" size="sm" className="h-8 gap-1.5 text-xs text-lucathi-navy" onClick={() => setIsCreateOpen(true)}>
          <Building2 className="size-3.5" /> + Cadastrar Sociedades
        </Button>
      </div>

      <div className="space-y-3">
        {companiesQuery.isLoading ? (
          <p className="py-4 text-center text-sm text-lucathi-gray">Carregando sociedades…</p>
        ) : companiesQuery.isError ? (
          <p className="py-4 text-center text-sm text-destructive">{errorMessage(companiesQuery.error)}</p>
        ) : companyRows.length === 0 ? (
          <p className="py-4 text-center text-sm text-lucathi-gray">
            Nenhuma sociedade cadastrada. Clique em &quot;+ Cadastrar Sociedades&quot; para começar.
          </p>
        ) : (
          companyRows.map(company => (
            <CompanyListCard
              key={company.id} company={company} familyId={familyId}
              people={peopleQuery.data ?? []} bySubject={bySubject} alertsLoading={alertsLoading}
              onOpenDetails={setDetailsCompanyId} onRequestRemove={setRemovingCompany}
            />
          ))
        )}
      </div>

      {detailsCompanyId ? (
        <CompanyDetailsModal companyId={detailsCompanyId} familyId={familyId} onClose={() => setDetailsCompanyId(null)} />
      ) : null}
      <DeleteCompanyConfirmDialog
        company={removingCompany} familyId={familyId} onClose={() => setRemovingCompany(null)}
        onConfirm={company => removeCompany.mutate({ familyId, companyId: company.id })} isPending={removeCompany.isPending}
      />
      {isCreateOpen ? (
        <CreateCompanyDialog
          open={isCreateOpen} familyId={familyId} onClose={() => setIsCreateOpen(false)}
          onSuccess={companyId => { setIsCreateOpen(false); setDetailsCompanyId(companyId); }}
        />
      ) : null}
    </section>
  );
}
