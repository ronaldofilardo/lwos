export const FUSO_PADRAO = "America/Sao_Paulo";
export const IDADE_MAXIMA_ANOS = 120;

const RE_DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;
const RE_DATA_BR = /^(\d{2})\/(\d{2})\/(\d{4})$/;

/** Valida data em formato YYYY-MM-DD e calendário real (rejeita 2023-02-29). */
export function isDataIsoValida(value: string): boolean {
  if (!RE_DATA_ISO.test(value)) return false;
  const [ano, mes, dia] = value.split("-").map(Number);
  const parsedDate = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    parsedDate.getUTCFullYear() === ano &&
    parsedDate.getUTCMonth() === mes - 1 &&
    parsedDate.getUTCDate() === dia
  );
}

/** Converte data dd/mm/aaaa (ou ISO YYYY-MM-DD) para ISO YYYY-MM-DD válido; null se inválida. */
export function parseDateBRToIso(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (RE_DATA_ISO.test(trimmed)) return isDataIsoValida(trimmed) ? trimmed : null;
  const brMatch = RE_DATA_BR.exec(trimmed);
  if (!brMatch) return null;
  const iso = `${brMatch[3]}-${brMatch[2]}-${brMatch[1]}`;
  return isDataIsoValida(iso) ? iso : null;
}

/** Data de hoje (YYYY-MM-DD) no fuso America/Sao_Paulo. */
export function hoje(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: FUSO_PADRAO });
}

export function idadeEmAnosCompletos(nascimento: string, ref: string = hoje()): number {
  if (!isDataIsoValida(nascimento) || !isDataIsoValida(ref)) return NaN;
  const [anoNasc, mesNasc, diaNasc] = nascimento.split("-").map(Number);
  const [anoRef, mesRef, diaRef] = ref.split("-").map(Number);
  let anos = anoRef - anoNasc;
  if (mesRef < mesNasc || (mesRef === mesNasc && diaRef < diaNasc)) anos -= 1;
  return anos;
}

export function idadeDecimal(nascimento: string, ref: string = hoje()): number {
  if (!isDataIsoValida(nascimento) || !isDataIsoValida(ref)) return NaN;
  const paraMs = (iso: string) => {
    const [ano, mes, dia] = iso.split("-").map(Number);
    return Date.UTC(ano, mes - 1, dia);
  };
  return (paraMs(ref) - paraMs(nascimento)) / 86_400_000 / 365.25;
}

export function formatarIdadeDecimal(anos: number): string {
  const texto = anos.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return `${texto} anos`;
}

/** Formata data somente-calendário (YYYY-MM-DD) em dd/mm/aaaa sem deslocamento UTC. */
export function formatDateOnlyBR(value: string | null | undefined): string {
  if (!value) return "";
  const [yyyy, mm, dd] = value.slice(0, 10).split("-");
  if (!yyyy || !mm || !dd) return value;
  return `${dd}/${mm}/${yyyy}`;
}

/** Formata timestamp (Date ou ISO) em dd/mm/aaaa no fuso America/Sao_Paulo. */
export function formatTimestampDateBR(value: Date | string | null | undefined): string {
  if (!value) return "";
  const parsed = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(parsed.getTime())) return typeof value === "string" ? value : "";
  return parsed.toLocaleDateString("pt-BR", { timeZone: FUSO_PADRAO });
}

export function isNascimentoValido(value: string, ref: string = hoje()): boolean {
  if (!isDataIsoValida(value) || value > ref) return false;
  const anos = idadeEmAnosCompletos(value, ref);
  return anos >= 0 && anos <= IDADE_MAXIMA_ANOS;
}
