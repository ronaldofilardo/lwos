import { useState } from "react";
import { Building2, Info, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { mascaraCnpj } from "@shared/validation";
import {
  companyTotalsFromRow,
  toNumberOrNull,
} from "@shared/domain/company-valuation";
import { Button } from "@/components/ui/button";
import { LabeledField } from "@/components/LabeledField";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { errorMessage } from "@/lib/trpcError";
import { CompanyDetailsModal } from "./CompanyDetailsModal";
import { formatAmount } from "./holdingDetails";
import { AlertIndicator } from "@/features/alerts/AlertIndicator";
import { levelFor } from "@/features/alerts/alerts";
import { useProjectAlerts } from "@/features/alerts/useProjectAlerts";
import { StakeholderManager } from "./common/StakeholderManager";
import { DeleteCompanyConfirmDialog } from "./common/DeleteCompanyConfirmDialog";

export function CompanyPanel({ familyId }: { familyId: string }) {
  const utils = trpc.useUtils();
  const people = trpc.people.list.useQuery({ familyId });
  const list = trpc.companies.list.useQuery({ familyId });
  const { counts, bySubject, loading: alertsLoading } = useProjectAlerts(familyId);
  const [detailsCompanyId, setDetailsCompanyId] = useState<string | null>(null);
  const [removingCompany, setRemovingCompany] = useState<{
    id: string;
    legalName: string;
    propertyCount: number;
  } | null>(null);

  const create = trpc.companies.create.useMutation({
    onSuccess: () => {
      utils.companies.list.invalidate({ familyId });
      setDetailsCompanyId(null);
      toast.success("Sociedade registrada.");
    },
    onError: error => toast.error(errorMessage(error)),
  });
  const removeCompany = trpc.companies.remove.useMutation({
    onSuccess: () => {
      utils.companies.list.invalidate({ familyId });
      setRemovingCompany(null);
      toast.success("Sociedade excluída.");
    },
    onError: error => toast.error(errorMessage(error)),
  });

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-lucathi-line bg-card p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lucathi-gray font-subtitle">
              Sociedades (Holdings / Offshore)
            </p>
            <p className="mt-1 text-sm text-lucathi-gray">
              Capital, participação societária e valor de mercado estimado.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="h-8 gap-1.5 text-xs text-lucathi-navy"
            onClick={() => setDetailsCompanyId(null)}
          >
            <Building2 className="size-3.5" /> Nova sociedade
          </Button>
        </div>

        <div className="mt-4 space-y-3">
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
                      {simples ? (
                        <span className="rounded-full bg-destructive text-destructive-foreground px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                          Simples Nacional
                        </span>
                      ) : null}
                      <AlertIndicator
                        level={levelFor(bySubject, "SOCIEDADE", item.id)}
                      />
                    </p>
                    {item.isOffshore ? (
                      <p className="text-xs font-medium text-lucathi-gray">Offshore</p>
                    ) : null}
                    {item.isOffshore ? null : (
                      <p className="text-xs text-lucathi-gray">
                        {item.taxNumber
                          ? `CNPJ ${mascaraCnpj(item.taxNumber)}`
                          : "CNPJ não informado"}
                      </p>
                    )}
                    <p className="text-xs text-lucathi-gray">
                      Capital Social Total:{" "}
                      {formatAmount(toNumberOrNull(item.capitalSocial), item.isOffshore)}
                    </p>
                    <p className="text-xs text-lucathi-gray">
                      PL: {formatAmount(toNumberOrNull(item.equity), item.isOffshore)}
                    </p>
                    <p className="text-xs text-lucathi-gray">
                      Valor Imóveis:{" "}
                      {formatAmount(item.propertyValue, item.isOffshore)}{" "}
                      ({item.propertyCount}{" "}
                      {item.propertyCount === 1 ? "imóvel" : "imóveis"})
                    </p>
                    <p className="text-xs text-lucathi-gray">
                      Valor de Mercado da Sociedade:{" "}
                      {formatAmount(
                        companyTotalsFromRow(item, item.propertyValue).estimatedValue,
                        item.isOffshore
                      )}
                    </p>
                    {item.notes ? (
                      <p className="mt-1 max-h-32 overflow-y-auto whitespace-pre-wrap text-xs text-lucathi-gray">
                        <span className="font-medium text-lucathi-navy">Observações:</span>{" "}
                        {item.notes}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 px-2 text-xs"
                      onClick={() => setDetailsCompanyId(item.id)}
                    >
                      <Info className="mr-1 size-3.5" /> Detalhes
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 px-2 text-xs text-status-danger-text hover:bg-status-danger-bg hover:text-status-danger-text"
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
            <p className="text-sm text-lucathi-gray text-center py-4">
              Nenhuma sociedade cadastrada. Clique em "Nova sociedade" para começar.
            </p>
          ) : null}
        </div>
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
        onConfirm={company => removeCompany.mutate({ familyId, companyId: company.id })}
        isPending={removeCompany.isPending}
      />
    </section>
  );
}