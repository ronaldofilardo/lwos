import { ItcmdBracketRule } from "./itcmd-types";

export const ITCMD_BASELINE_PART_B: Record<string, ItcmdBracketRule[]> = {
  MT: [
    { uf: "MT", bracketOrder: 1, limitValue: 1500, rate: 0.0, indexedUnitName: "UPF-MT", indexedUnitValue: 250.83 },
    { uf: "MT", bracketOrder: 2, limitValue: 4000, rate: 2.0, indexedUnitName: "UPF-MT", indexedUnitValue: 250.83 },
    { uf: "MT", bracketOrder: 3, limitValue: 8000, rate: 4.0, indexedUnitName: "UPF-MT", indexedUnitValue: 250.83 },
    { uf: "MT", bracketOrder: 4, limitValue: 16000, rate: 6.0, indexedUnitName: "UPF-MT", indexedUnitValue: 250.83 },
    { uf: "MT", bracketOrder: 5, limitValue: 999999999, rate: 8.0, indexedUnitName: "UPF-MT", indexedUnitValue: 250.83 },
  ],
  PA: [
    { uf: "PA", bracketOrder: 1, limitValue: 15000, rate: 2.0, indexedUnitName: "UPF-PA", indexedUnitValue: 4.8013 },
    { uf: "PA", bracketOrder: 2, limitValue: 50000, rate: 3.0, indexedUnitName: "UPF-PA", indexedUnitValue: 4.8013 },
    { uf: "PA", bracketOrder: 3, limitValue: 150000, rate: 4.0, indexedUnitName: "UPF-PA", indexedUnitValue: 4.8013 },
    { uf: "PA", bracketOrder: 4, limitValue: 350000, rate: 5.0, indexedUnitName: "UPF-PA", indexedUnitValue: 4.8013 },
    { uf: "PA", bracketOrder: 5, limitValue: 999999999, rate: 6.0, indexedUnitName: "UPF-PA", indexedUnitValue: 4.8013 },
  ],
  PB: [
    { uf: "PB", bracketOrder: 1, limitValue: 125000, rate: 2.0 },
    { uf: "PB", bracketOrder: 2, limitValue: 400000, rate: 4.0 },
    { uf: "PB", bracketOrder: 3, limitValue: 1000000, rate: 6.0 },
    { uf: "PB", bracketOrder: 4, limitValue: 999999999, rate: 8.0 },
  ],
  PE: [
    { uf: "PE", bracketOrder: 1, limitValue: 50000, rate: 0.0 },
    { uf: "PE", bracketOrder: 2, limitValue: 317412.45, rate: 2.0 },
    { uf: "PE", bracketOrder: 3, limitValue: 476118.68, rate: 4.0 },
    { uf: "PE", bracketOrder: 4, limitValue: 634824.91, rate: 6.0 },
    { uf: "PE", bracketOrder: 5, limitValue: 999999999, rate: 8.0 },
  ],
  PI: [
    { uf: "PI", bracketOrder: 1, limitValue: 10000, rate: 2.0, indexedUnitName: "UPF-PI", indexedUnitValue: 4.74 },
    { uf: "PI", bracketOrder: 2, limitValue: 150000, rate: 4.0, indexedUnitName: "UPF-PI", indexedUnitValue: 4.74 },
    { uf: "PI", bracketOrder: 3, limitValue: 999999999, rate: 6.0, indexedUnitName: "UPF-PI", indexedUnitValue: 4.74 },
  ],
  PR: [{ uf: "PR", bracketOrder: 1, limitValue: 999999999, rate: 4.0 }],
  RJ: [
    { uf: "RJ", bracketOrder: 1, limitValue: 70000, rate: 4.0, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
    { uf: "RJ", bracketOrder: 2, limitValue: 100000, rate: 4.5, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
    { uf: "RJ", bracketOrder: 3, limitValue: 200000, rate: 5.0, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
    { uf: "RJ", bracketOrder: 4, limitValue: 300000, rate: 6.0, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
    { uf: "RJ", bracketOrder: 5, limitValue: 400000, rate: 7.0, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
    { uf: "RJ", bracketOrder: 6, limitValue: 999999999, rate: 8.0, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
  ],
  RN: [
    { uf: "RN", bracketOrder: 1, limitValue: 500000, rate: 3.0 },
    { uf: "RN", bracketOrder: 2, limitValue: 1000000, rate: 4.0 },
    { uf: "RN", bracketOrder: 3, limitValue: 3000000, rate: 5.0 },
    { uf: "RN", bracketOrder: 4, limitValue: 999999999, rate: 6.0 },
  ],
  RO: [
    { uf: "RO", bracketOrder: 1, limitValue: 1250, rate: 2.0, indexedUnitName: "UPF", indexedUnitValue: 119.14 },
    { uf: "RO", bracketOrder: 2, limitValue: 6170, rate: 3.0, indexedUnitName: "UPF", indexedUnitValue: 119.14 },
    { uf: "RO", bracketOrder: 3, limitValue: 999999999, rate: 4.0, indexedUnitName: "UPF", indexedUnitValue: 119.14 },
  ],
  RR: [{ uf: "RR", bracketOrder: 1, limitValue: 999999999, rate: 4.0 }],
  RS: [
    { uf: "RS", bracketOrder: 1, limitValue: 2000, rate: 0.0, indexedUnitName: "UPF", indexedUnitValue: 27.13 },
    { uf: "RS", bracketOrder: 2, limitValue: 10000, rate: 3.0, indexedUnitName: "UPF", indexedUnitValue: 27.13 },
    { uf: "RS", bracketOrder: 3, limitValue: 30000, rate: 4.0, indexedUnitName: "UPF", indexedUnitValue: 27.13 },
    { uf: "RS", bracketOrder: 4, limitValue: 50000, rate: 5.0, indexedUnitName: "UPF", indexedUnitValue: 27.13 },
    { uf: "RS", bracketOrder: 5, limitValue: 999999999, rate: 6.0, indexedUnitName: "UPF", indexedUnitValue: 27.13 },
  ],
  SC: [
    { uf: "SC", bracketOrder: 1, limitValue: 20000, rate: 1.0 },
    { uf: "SC", bracketOrder: 2, limitValue: 50000, rate: 3.0 },
    { uf: "SC", bracketOrder: 3, limitValue: 150000, rate: 5.0 },
    { uf: "SC", bracketOrder: 4, limitValue: 999999999, rate: 7.0 },
  ],
  SE: [
    { uf: "SE", bracketOrder: 1, limitValue: 500, rate: 0.0, indexedUnitName: "UFP", indexedUnitValue: 72.61 },
    { uf: "SE", bracketOrder: 2, limitValue: 2417, rate: 3.0, indexedUnitName: "UFP", indexedUnitValue: 72.61 },
    { uf: "SE", bracketOrder: 3, limitValue: 12086, rate: 6.0, indexedUnitName: "UFP", indexedUnitValue: 72.61 },
    { uf: "SE", bracketOrder: 4, limitValue: 999999999, rate: 8.0, indexedUnitName: "UFP", indexedUnitValue: 72.61 },
  ],
  SP: [{ uf: "SP", bracketOrder: 1, limitValue: 999999999, rate: 4.0, indexedUnitName: "UFESP", indexedUnitValue: 35.36 }],
  TO: [
    { uf: "TO", bracketOrder: 1, limitValue: 25000, rate: 0.0 },
    { uf: "TO", bracketOrder: 2, limitValue: 100000, rate: 2.0 },
    { uf: "TO", bracketOrder: 3, limitValue: 500000, rate: 4.0 },
    { uf: "TO", bracketOrder: 4, limitValue: 2000000, rate: 6.0 },
    { uf: "TO", bracketOrder: 5, limitValue: 999999999, rate: 8.0 },
  ],
};
