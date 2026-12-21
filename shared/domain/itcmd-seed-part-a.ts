import { ItcmdBracketRule } from "./itcmd-types";

export const ITCMD_BASELINE_PART_A: Record<string, ItcmdBracketRule[]> = {
  AC: [
    { uf: "AC", bracketOrder: 1, limitValue: 50000, rate: 0.0 },
    { uf: "AC", bracketOrder: 2, limitValue: 1500000, rate: 4.0 },
    { uf: "AC", bracketOrder: 3, limitValue: 2500000, rate: 5.0 },
    { uf: "AC", bracketOrder: 4, limitValue: 3500000, rate: 6.0 },
    { uf: "AC", bracketOrder: 5, limitValue: 999999999, rate: 7.0 },
  ],
  AL: [{ uf: "AL", bracketOrder: 1, limitValue: 999999999, rate: 4.0 }],
  AM: [
    { uf: "AM", bracketOrder: 1, limitValue: 400000, rate: 0.0 },
    { uf: "AM", bracketOrder: 2, limitValue: 2000000, rate: 2.0 },
    { uf: "AM", bracketOrder: 3, limitValue: 6000000, rate: 3.0 },
    { uf: "AM", bracketOrder: 4, limitValue: 999999999, rate: 4.0 },
  ],
  AP: [
    { uf: "AP", bracketOrder: 1, limitValue: 5000, rate: 2.0, indexedUnitName: "UPF-AP", indexedUnitValue: 4.6802 },
    { uf: "AP", bracketOrder: 2, limitValue: 50000, rate: 3.0, indexedUnitName: "UPF-AP", indexedUnitValue: 4.6802 },
    { uf: "AP", bracketOrder: 3, limitValue: 100000, rate: 4.0, indexedUnitName: "UPF-AP", indexedUnitValue: 4.6802 },
    { uf: "AP", bracketOrder: 4, limitValue: 200000, rate: 5.0, indexedUnitName: "UPF-AP", indexedUnitValue: 4.6802 },
    { uf: "AP", bracketOrder: 5, limitValue: 999999999, rate: 6.0, indexedUnitName: "UPF-AP", indexedUnitValue: 4.6802 },
  ],
  BA: [
    { uf: "BA", bracketOrder: 1, limitValue: 100000, rate: 0.0 },
    { uf: "BA", bracketOrder: 2, limitValue: 200000, rate: 4.0 },
    { uf: "BA", bracketOrder: 3, limitValue: 300000, rate: 6.0 },
    { uf: "BA", bracketOrder: 4, limitValue: 999999999, rate: 8.0 },
  ],
  CE: [
    { uf: "CE", bracketOrder: 1, limitValue: 7000, rate: 0.0, indexedUnitName: "Ufirce", indexedUnitValue: 6.02969 },
    { uf: "CE", bracketOrder: 2, limitValue: 10000, rate: 2.0, indexedUnitName: "Ufirce", indexedUnitValue: 6.02969 },
    { uf: "CE", bracketOrder: 3, limitValue: 20000, rate: 4.0, indexedUnitName: "Ufirce", indexedUnitValue: 6.02969 },
    { uf: "CE", bracketOrder: 4, limitValue: 40000, rate: 6.0, indexedUnitName: "Ufirce", indexedUnitValue: 6.02969 },
    { uf: "CE", bracketOrder: 5, limitValue: 999999999, rate: 8.0, indexedUnitName: "Ufirce", indexedUnitValue: 6.02969 },
  ],
  DF: [
    { uf: "DF", bracketOrder: 1, limitValue: 1578314.94, rate: 4.0 },
    { uf: "DF", bracketOrder: 2, limitValue: 3156629.87, rate: 5.0 },
    { uf: "DF", bracketOrder: 3, limitValue: 999999999, rate: 6.0 },
  ],
  ES: [{ uf: "ES", bracketOrder: 1, limitValue: 999999999, rate: 4.0 }],
  GO: [
    { uf: "GO", bracketOrder: 1, limitValue: 25000, rate: 2.0 },
    { uf: "GO", bracketOrder: 2, limitValue: 200000, rate: 4.0 },
    { uf: "GO", bracketOrder: 3, limitValue: 600000, rate: 6.0 },
    { uf: "GO", bracketOrder: 4, limitValue: 999999999, rate: 8.0 },
  ],
  MA: [
    { uf: "MA", bracketOrder: 1, limitValue: 48576, rate: 0.0 },
    { uf: "MA", bracketOrder: 2, limitValue: 300000, rate: 3.0 },
    { uf: "MA", bracketOrder: 3, limitValue: 600000, rate: 4.0 },
    { uf: "MA", bracketOrder: 4, limitValue: 900000, rate: 5.0 },
    { uf: "MA", bracketOrder: 5, limitValue: 1200000, rate: 6.0 },
    { uf: "MA", bracketOrder: 6, limitValue: 999999999, rate: 7.0 },
  ],
  MG: [{ uf: "MG", bracketOrder: 1, limitValue: 999999999, rate: 5.0 }],
  MS: [
    { uf: "MS", bracketOrder: 1, limitValue: 100000, rate: 0.0 },
    { uf: "MS", bracketOrder: 2, limitValue: 999999999, rate: 6.0 },
  ],
};
