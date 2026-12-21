import { ITCMD_BASELINE_PART_A } from "./itcmd-seed-part-a";
import { ITCMD_BASELINE_PART_B } from "./itcmd-seed-part-b";
import { ItcmdBracketRule } from "./itcmd-types";

export const DEFAULT_ITCMD_BASELINE: Record<string, ItcmdBracketRule[]> = {
  ...ITCMD_BASELINE_PART_A,
  ...ITCMD_BASELINE_PART_B,
};

const ALL_UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

export function getBaselineBracketsForUf(uf: string): ItcmdBracketRule[] {
  const norm = uf.trim().toUpperCase();
  if (DEFAULT_ITCMD_BASELINE[norm]) {
    return DEFAULT_ITCMD_BASELINE[norm];
  }
  return [{ uf: norm, bracketOrder: 1, limitValue: 999999999, rate: 4.0 }];
}

export function getAllBaselineBrackets(): ItcmdBracketRule[] {
  return ALL_UFS.flatMap(uf => getBaselineBracketsForUf(uf));
}
