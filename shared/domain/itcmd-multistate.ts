import { round2 } from "../validation/dinheiro";
import { getBaselineBracketsForUf } from "./itcmd-seed-data";
import { calculateItcmdForUf } from "./itcmd-engine";
import {
  ItcmdBracketRule,
  MultiStateSuccessionResult,
  StateCompetenceSummary,
} from "./itcmd-types";



export interface PropertyItcmdInput {
  id: string;
  description: string;
  marketValue: number;
  uf?: string | null;
}

export function computePropertyIndividualItcmd(
  property: { marketValue: number; uf?: string | null },
  fallbackUf: string = "SP",
  customBrackets?: ItcmdBracketRule[]
) {
  const uf = (property.uf?.trim() || fallbackUf).toUpperCase();
  const brackets = customBrackets ?? getBaselineBracketsForUf(uf);
  const res = calculateItcmdForUf(property.marketValue, brackets);
  return { uf, tax: res.totalTax, rate: res.effectiveRate };
}

export function computeMultiStateSuccessionTax(
  properties: PropertyItcmdInput[],
  holdingsAndAssetsValue: number,
  domicileUf: string = "SP",
  bracketsByUf?: Record<string, ItcmdBracketRule[]>
): MultiStateSuccessionResult {
  const normDomicile = domicileUf.trim().toUpperCase();
  const byStateMap = new Map<string, { count: number; base: number }>();

  for (const property of properties) {
    const uf = (property.uf?.trim() || normDomicile).toUpperCase();
    const cur = byStateMap.get(uf) ?? { count: 0, base: 0 };
    cur.count += 1;
    cur.base += Math.max(0, Number(property.marketValue) || 0);
    byStateMap.set(uf, cur);
  }

  const byState: StateCompetenceSummary[] = [];
  let totalPatrimony = 0;
  let totalTax = 0;

  for (const [uf, stateEntry] of byStateMap.entries()) {
    const brackets = bracketsByUf?.[uf] ?? getBaselineBracketsForUf(uf);
    const res = calculateItcmdForUf(stateEntry.base, brackets);
    byState.push({
      uf,
      scope: `${stateEntry.count} imóvel(is) no estado`,
      itemCount: stateEntry.count,
      patrimonyBase: round2(stateEntry.base),
      taxAmount: res.totalTax,
      effectiveRate: res.effectiveRate,
    });
    totalPatrimony += stateEntry.base;
    totalTax += res.totalTax;
  }

  const mobileBase = Math.max(0, Number(holdingsAndAssetsValue) || 0);
  if (mobileBase > 0) {
    const domicileBrackets =
      bracketsByUf?.[normDomicile] ?? getBaselineBracketsForUf(normDomicile);
    const resMobile = calculateItcmdForUf(mobileBase, domicileBrackets);
    byState.push({
      uf: normDomicile,
      scope: "Sociedades e Ativos (Domicílio)",
      itemCount: 1,
      patrimonyBase: round2(mobileBase),
      taxAmount: resMobile.totalTax,
      effectiveRate: resMobile.effectiveRate,
    });
    totalPatrimony += mobileBase;
    totalTax += resMobile.totalTax;
  }

  const effectiveRate =
    totalPatrimony > 0 ? round2((totalTax / totalPatrimony) * 100) : 0;
  return {
    totalPatrimony: round2(totalPatrimony),
    totalTax: round2(totalTax),
    effectiveRate,
    byState,
  };
}
