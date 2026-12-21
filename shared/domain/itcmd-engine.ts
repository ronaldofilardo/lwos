import { round2 } from "../validation/dinheiro";
import {
  ItcmdBracketRule,
  ItcmdCalculationResult,
  ItcmdCalculationSlice,
} from "./itcmd-types";

export function convertIndexedLimits(brackets: ItcmdBracketRule[]): ItcmdBracketRule[] {
  return brackets.map(bracket => {
    const unitVal = Number(bracket.indexedUnitValue);
    if (unitVal && unitVal > 0 && bracket.indexedUnitName) {
      return {
        ...bracket,
        limitValue: round2(Number(bracket.limitValue) * unitVal),
        deductionValue: bracket.deductionValue ? round2(Number(bracket.deductionValue) * unitVal) : 0,
      };
    }
    return { ...bracket, limitValue: Number(bracket.limitValue) };
  });
}

function normalizeRatePercent(rawRate: number | string | null | undefined): number {
  const numRate = Number(rawRate) || 0;
  return numRate > 0 && numRate <= 0.2 ? round2(numRate * 100) : numRate;
}

function evaluateBracketSlice(
  bracket: ItcmdBracketRule,
  isLast: boolean,
  base: number,
  remaining: number,
  prevLimit: number
): { slice: ItcmdCalculationSlice | null; nextLimit: number; tax: number; used: number } {
  const limit = Number(bracket.limitValue);
  const bracketCeiling = isLast && limit <= prevLimit ? Infinity : limit;
  const sliceCapacity = bracketCeiling - prevLimit;
  if (remaining <= 0 || sliceCapacity <= 0) {
    return { slice: null, nextLimit: prevLimit, tax: 0, used: 0 };
  }
  const sliceBase = Math.min(remaining, sliceCapacity);
  const ratePct = normalizeRatePercent(bracket.rate);
  const tax = round2((sliceBase * ratePct) / 100);
  return {
    slice: {
      order: bracket.bracketOrder,
      fromValue: prevLimit,
      toValue: bracketCeiling === Infinity ? base : bracketCeiling,
      sliceBase: round2(sliceBase),
      rate: ratePct,
      taxAmount: tax,
    },
    nextLimit: bracketCeiling,
    tax,
    used: sliceBase,
  };
}

export function calculateItcmdForUf(
  patrimony: number,
  rawBrackets: ItcmdBracketRule[]
): ItcmdCalculationResult {
  const base = Math.max(0, Number(patrimony) || 0);
  if (!rawBrackets || rawBrackets.length === 0 || base === 0) {
    return { uf: rawBrackets[0]?.uf ?? "", patrimonyBase: base, totalTax: 0, effectiveRate: 0, slices: [] };
  }
  const sorted = [...convertIndexedLimits(rawBrackets)].sort((left, right) => left.bracketOrder - right.bracketOrder);
  const slices: ItcmdCalculationSlice[] = [];
  let remaining = base;
  let prevLimit = 0;
  let totalTax = 0;

  sorted.forEach((bracket, index) => {
    const step = evaluateBracketSlice(bracket, index === sorted.length - 1, base, remaining, prevLimit);
    if (!step.slice) return;
    slices.push(step.slice);
    totalTax = round2(totalTax + step.tax);
    remaining = Math.max(0, remaining - step.used);
    prevLimit = step.nextLimit;
  });

  const first = rawBrackets[0];
  return {
    uf: first.uf,
    patrimonyBase: round2(base),
    totalTax,
    effectiveRate: round2((totalTax / base) * 100),
    slices,
    indexedUnitName: first.indexedUnitName,
    indexedUnitValue: first.indexedUnitValue ? Number(first.indexedUnitValue) : null,
  };
}
