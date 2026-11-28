import { useState } from "react";
import { Building2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { mascaraCnpj } from "@shared/validation";
import {
  companyTotalsFromRow,
  toNumberOrNull,
} from "@shared/domain/company-valuation";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { CompanyDetailsModal } from "./CompanyDetailsModal";
import { formatAmount } from "./holdingDetails";
import { AlertIndicator } from "@/features/alerts/AlertIndicator";
import { levelFor } from "@/features/alerts/alerts";
import { useProjectAlerts } from "@/features/alerts/useProjectAlerts";
import { StakeholderManager } from "./common/StakeholderManager";
import { DeleteCompanyConfirmDialog } from "./common/DeleteCompanyConfirmDialog";
import { CreateCompanyDialog } from "./common/CreateCompanyDialog";

export function CompanyPanel({ familyId }: { familyId: string }) {
  const utils = trpc.useUtils();
  const people = trpc.people.list.useQuery({ familyId });
  const list = trpc.companies.list.useQuery({ familyId });
  const { counts, bySubject, loading: alertsLoading } = useProjectAlerts(familyId);
  const [detailsCompanyId, setDetailsCompanyId] = useState<string | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [removingCompany, setRemovingCompany] = useState<{
    id: string;
    legalName: string;
    propertyCount: number;
  } | null>(null);

  const removeCompany = trpc.companies.remove.useMutation({
    onSuccess: () => {
      utils.companies.list.invalidate({ familyId });
      setRemovingCompany(null);
      toast.success("Sociedade excluída.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  return (
    <section className="rounded-2xl border border-lucathi-line bg-card p-6 shadow-sm space-y-6">
      {/* Header — ícone + título + botão */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-lucathi-mist text-lucathi-navy">
            <Building2 className="size-5" />
          </div>
          <h2 className="font-display text-2xl text-lucathi-navy">Sociedades</h2>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="h-8 gap-1.5 text-xs text-lucathi-navy"
          onClick={() => setIsCreateOpen(true)}
        >
          <Building2 className="size-3.5" /> + Cadastrar Sociedades
        </Button>
      </div>

      {/* Lista */}
      <div className="space-y-3">
        {list.data?.map(item => {
          const simples = item.taxRegime === "SIMPLES_NACIONAL";
          return (
            <div
              key={item.id}
              className={
                simples
                  ? "rounded-xl border-2 border-status-danger-text bg-status-danger-bg/40 px-4 py-3"
                  : "rounded-xl bg-lucathi-mist px-4 py-3"
              }
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
                    {item.legalName}
                    {item.taxRegime === "SIMPLES_NACIONAL" ? (
                      <span className="inline-flex items-center rounded-full border border-status-danger-text/40 bg-status-danger-bg px-2 py-0.5 text-[11px] font-semibold text-status-danger-text">
                        Simples Nacional
                      </span>
                    ) : item.taxRegime === "LUCRO_PRESUMIDO" ? (
                      <span className="inline-flex items-center rounded-full border border-lucathi-line bg-card px-2 py-0.5 text-[11px] font-semibold text-lucathi-navy">
                        Lucro Presumido
                      </span>
                    ) : item.taxRegime === "LUCRO_REAL" ? (
                      <span className="inline-flex items-center rounded-full border border-lucathi-line bg-card px-2 py-0.5 text-[11px] font-semibold text-lucathi-navy">
                        Lucro Real
                      </span>
                    ) : null}
                    {!alertsLoading ? (
                      <AlertIndicator
                        level={levelFor(bySubject, item.id)}
                        reasons={counts ? [] : []}
                      />
                    ) : null}
                  </p>
                  <p className="text-xs text-lucathi-gray">
                    {mascaraCnpj(item.cnpj ?? "")}
                    {item.isOffshore ? " · Offshore" : ""}
                  </p>
                  {toNumberOrNull(item.marketValue) !== null ? (
                    <p className="text-xs text-lucathi-gray">
                      Valor de mercado estimado:{" "}
                      {formatAmount(companyTotalsFromRow(item, item.propertyValue).marketValue)}
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs"
                    onClick={() => setDetailsCompanyId(item.id)}
                  >
                    Detalhes
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 px-2 text-xs text-status-danger-text hover:bg-status-danger-bg"
                    onClick={() =>
                      setRemovingCompany({
                        id: item.id,
                        legalName: item.legalName,
                        propertyCount: item.propertyCount,
                      })
                    }
                    title="Excluir sociedade"
                  >
                    <Trash2 className="mr-1 size-3.5" /> Excluir
                  </Button>
                </div>
              </div>
              <StakeholderManager
                companyId={item.id}
                familyId={familyId}
                people={people.data ?? []}
                totals={companyTotalsFromRow(item, item.propertyValue)}
                international={item.isOffshore}
              />
            </div>
          );
        })}
        {!list.data?.length ? (
          <p className="py-4 text-center text-sm text-lucathi-gray">
            Nenhuma sociedade cadastrada. Clique em "+ Cadastrar Sociedades" para começar.
          </p>
        ) : null}
      </div>

      {detailsCompanyId ? (
        <CompanyDetailsModal
          companyId={detailsCompanyId}
          familyId={familyId}
          onClose={() => setDetailsCompanyId(null)}
        />
      ) : null}

      <DeleteCompanyConfirmDialog
        company={removingCompany}
        familyId={familyId}
        onClose={() => setRemovingCompany(null)}
        onConfirm={company =>
          removeCompany.mutate({ familyId, companyId: company.id })
        }
        isPending={removeCompany.isPending}
      />

      {isCreateOpen ? (
        <CreateCompanyDialog
          open={isCreateOpen}
          familyId={familyId}
          onClose={() => setIsCreateOpen(false)}
          onSuccess={companyId => {
            setIsCreateOpen(false);
            setDetailsCompanyId(companyId);
          }}
        />
      ) : null}
    </section>
  );
}
