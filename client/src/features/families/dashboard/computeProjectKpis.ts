import { formatBRL } from "@/features/properties/propertyCardView";
import { companyTotalsFromRow, toNumberOrNull, type EstimatedValueInput } from "@shared/domain/company-valuation";

type KpiInput = {
  properties: Array<{ marketValue?: string | number | null }>;
  companies: Array<EstimatedValueInput & { propertyValue?: string | number | null; capitalSocial?: string | number | null; equity?: string | number | null; shareQuantity?: string | number | null }>;
  assets: Array<{ declaredValue?: string | number | null }>;
  documents: Array<{ status: string }>;
  counts?: { vermelho: number; amarelo: number } | null;
  alertsLoading: boolean;
  wealthLoading: boolean;
  docsLoading: boolean;
};

function formatAlertSummary(counts: KpiInput["counts"], loading: boolean) {
  if (loading) return { alertValue: "—", alertSub: "Verificando…", alertVariant: "default" as const };
  const red = counts?.vermelho ?? 0;
  const yellow = counts?.amarelo ?? 0;
  if (red + yellow === 0) return { alertValue: "Sem alertas", alertSub: "Nenhuma certidão em risco", alertVariant: "default" as const };
  const parts = [
    red > 0 ? `${red} verm.` : "",
    yellow > 0 ? `${yellow} amar.` : "",
  ].filter(Boolean);
  return {
    alertValue: parts.join(", "),
    alertSub: `${red} vermelho(s), ${yellow} amarelo(s)`,
    alertVariant: red > 0 ? ("alert" as const) : ("default" as const),
  };
}

function formatDocsSummary(documents: KpiInput["documents"], loading: boolean) {
  const docsOk = documents.filter(doc => doc.status !== "PENDENTE").length;
  const docsTotal = documents.length;
  const docsSub = docsTotal === 0 ? "Nenhum requisito gerado" : docsOk === docsTotal ? "Todos entregues" : `${docsTotal - docsOk} pendente(s)`;
  return {
    docsValue: loading ? "—" : `${docsOk}/${docsTotal}`,
    docsSub,
    docsVariant: !loading && docsTotal > 0 && docsOk === docsTotal ? ("ok" as const) : ("default" as const),
  };
}

export function computeProjectKpis(input: KpiInput) {
  const propTotal = input.properties.reduce((sum, prop) => sum + (toNumberOrNull(prop.marketValue) ?? 0), 0);
  const compTotal = input.companies.reduce((sum, company) => sum + (companyTotalsFromRow(company, company.propertyValue).estimatedValue ?? 0), 0);
  const assetTotal = input.assets.reduce((sum, asset) => sum + (toNumberOrNull(asset.declaredValue) ?? 0), 0);
  return {
    wealthValue: input.wealthLoading ? "—" : (formatBRL(propTotal + compTotal + assetTotal) ?? "R$ 0"),
    wealthSub: `${input.properties.length} imóv. · ${input.companies.length} soc. · ${input.assets.length} ativos`,
    ...formatDocsSummary(input.documents, input.docsLoading),
    ...formatAlertSummary(input.counts, input.alertsLoading),
  };
}
