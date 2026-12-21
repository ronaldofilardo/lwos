import { Trash2 } from "lucide-react";
import { mascaraCnpj } from "@shared/validation";
import { companyTotalsFromRow, type EstimatedValueInput } from "@shared/domain/company-valuation";
import { Button } from "@/components/ui/button";
import { AlertIndicator } from "@/features/alerts/AlertIndicator";
import { levelFor, type SubjectAlerts } from "@/features/alerts/alerts";
import { formatAmount } from "./holdingDetails";
import { StakeholderManager } from "./common/StakeholderManager";

export type CompanyListRow = EstimatedValueInput & {
  id: string; legalName: string; taxNumber: string | null; isOffshore: boolean; taxRegime: string | null;
  capitalSocial: string | null; shareQuantity: string | null; equity: string | null;
  propertyCount: number; propertyValue: number;
};

const TAX_REGIME_BADGE: Record<string, { label: string; className: string }> = {
  SIMPLES_NACIONAL: { label: "Simples Nacional", className: "border-status-danger-text/40 bg-status-danger-bg text-status-danger-text" },
  LUCRO_PRESUMIDO: { label: "Lucro Presumido", className: "border-lucathi-line bg-card text-lucathi-navy" },
  LUCRO_REAL: { label: "Lucro Real", className: "border-lucathi-line bg-card text-lucathi-navy" },
};

type CompanyListCardProps = {
  company: CompanyListRow;
  familyId: string;
  people: { id: string; fullName: string }[];
  bySubject: SubjectAlerts | undefined;
  alertsLoading: boolean;
  onOpenDetails: (companyId: string) => void;
  onRequestRemove: (company: { id: string; legalName: string; propertyCount: number }) => void;
};

export function CompanyListCard({
  company, familyId, people, bySubject, alertsLoading, onOpenDetails, onRequestRemove,
}: CompanyListCardProps) {
  const isSimples = company.taxRegime === "SIMPLES_NACIONAL";
  const badge = company.taxRegime ? TAX_REGIME_BADGE[company.taxRegime] : undefined;
  const totals = companyTotalsFromRow(company, company.propertyValue);
  const cardClass = isSimples
    ? "rounded-xl border-2 border-status-danger-text bg-status-danger-bg/40 px-4 py-3"
    : "rounded-xl bg-lucathi-mist px-4 py-3";

  return (
    <div className={cardClass}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="flex flex-wrap items-center gap-1.5 text-sm font-medium">
            {company.legalName}
            {badge && (
              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badge.className}`}>
                {badge.label}
              </span>
            )}
            {!alertsLoading && (
              <AlertIndicator level={levelFor(bySubject, "SOCIEDADE", company.id)} reasons={[]} />
            )}
          </p>
          <p className="text-xs text-lucathi-gray">
            {mascaraCnpj(company.taxNumber ?? "")}
            {company.isOffshore && " · Offshore"}
          </p>
          {totals.estimatedValue !== null && (
            <p className="text-xs text-lucathi-gray">
              Valor de mercado estimado: {formatAmount(totals.estimatedValue, company.isOffshore)}
            </p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-7 px-2 text-xs" onClick={() => onOpenDetails(company.id)}>
            Detalhes
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs text-status-danger-text hover:bg-status-danger-bg"
            onClick={() => onRequestRemove({ id: company.id, legalName: company.legalName, propertyCount: company.propertyCount })}
            title="Excluir sociedade"
          >
            <Trash2 className="mr-1 size-3.5" /> Excluir
          </Button>
        </div>
      </div>
      <StakeholderManager
        companyId={company.id}
        familyId={familyId}
        people={people}
        totals={totals}
        international={company.isOffshore}
      />
    </div>
  );
}
