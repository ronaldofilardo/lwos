import type { BrasilApiCnpjResponse, BrasilApiQsaItem } from "./brasilapi-types";
import { UFS, type Uf } from "../../../shared/validation/uf";
import { societaryTypeValues, taxRegimeValues } from "../../../drizzle/schema";

export type SocietaryType = (typeof societaryTypeValues)[number];
export type TaxRegime = (typeof taxRegimeValues)[number];

export type MappedCompanyData = {
  legalName: string | null; uf: Uf | null; sede: string | null; cep: string | null;
  street: string | null; number: string | null; complement: string | null;
  district: string | null; city: string | null; societaryType: SocietaryType | null;
  taxRegime: TaxRegime | null; corporatePurpose: string | null; capitalSocial: number | null;
  administrator1: string | null; administrator2: string | null;
  stakeholders: Array<{ name: string; percentage: number }>;
};

function resolveSocietaryType(code?: number | null, desc?: string | null): SocietaryType | null {
  const text = (desc ?? "").toUpperCase();
  if (code === 2062 || text.includes("LIMITADA") || text.includes("LTDA")) return "LTDA";
  if (code === 2046 || code === 2054 || text.includes("ANONIMA") || text.includes("ANÔNIMA")) return "SA";
  if (text.includes("CONTA DE PARTICIP") || text.includes("SCP")) return "SCP";
  return null;
}

function formatSede(payload: BrasilApiCnpjResponse): string | null {
  const streetLine = payload.descricao_tipo_de_logradouro
    ? `${payload.descricao_tipo_de_logradouro} ${payload.logradouro ?? ""}`.trim()
    : payload.logradouro;
  const cityLine = payload.municipio && payload.uf ? `${payload.municipio}/${payload.uf}` : payload.municipio;
  const parts = [
    streetLine,
    payload.numero ? `nº ${payload.numero}` : null,
    payload.complemento,
    payload.bairro,
    cityLine,
    payload.cep ? `CEP ${payload.cep}` : null,
  ].filter(Boolean);
  return parts.length ? parts.join(", ").slice(0, 160) : null;
}

function isAdminRole(qual?: string | null): boolean {
  const upper = (qual ?? "").toUpperCase();
  return upper.includes("ADMINISTRA") || upper.includes("DIRETOR") || upper.includes("PRESIDENTE");
}

function extractAdministrators(qsa?: BrasilApiQsaItem[] | null): [string | null, string | null] {
  if (!qsa?.length) return [null, null];
  const admins = qsa
    .filter(partner => Boolean(partner.nome_socio?.trim()) && isAdminRole(partner.qualificacao_socio))
    .map(partner => partner.nome_socio!.trim().slice(0, 120));
  const fallback = qsa
    .filter(partner => Boolean(partner.nome_socio?.trim()))
    .map(partner => partner.nome_socio!.trim().slice(0, 120));
  const pool = admins.length ? admins : fallback;
  return [pool[0] ?? null, pool[1] ?? null];
}

function trimSlice(value: unknown, limit: number): string | null {
  const text = value ? String(value).trim() : "";
  return text ? text.slice(0, limit) : null;
}

function mapAddress(payload: BrasilApiCnpjResponse) {
  const rawStreet = [payload.descricao_tipo_de_logradouro, payload.logradouro].filter(Boolean).join(" ").trim();
  const digitsCep = payload.cep ? String(payload.cep).replace(/\D/g, "").slice(0, 8) : "";
  return {
    uf: payload.uf && UFS.includes(payload.uf as Uf) ? (payload.uf as Uf) : null,
    sede: formatSede(payload),
    cep: digitsCep || null,
    street: rawStreet ? rawStreet.slice(0, 160) : null,
    number: trimSlice(payload.numero, 20),
    complement: trimSlice(payload.complemento, 80),
    district: trimSlice(payload.bairro, 80),
    city: trimSlice(payload.municipio, 120),
  };
}

export function mapBrasilApiToCompanyData(payload: BrasilApiCnpjResponse): MappedCompanyData {
  const societaryType = resolveSocietaryType(payload.codigo_natureza_juridica, payload.natureza_juridica);
  const isSimples = payload.opcao_pelo_simples === true && societaryType !== "SA";
  const [administrator1, administrator2] = extractAdministrators(payload.qsa);
  const stakeholders = (payload.qsa ?? [])
    .map(partner => partner.nome_socio?.trim())
    .filter((name): name is string => Boolean(name))
    .map(name => ({ name: name.slice(0, 160), percentage: 0 }));

  return {
    legalName: trimSlice(payload.razao_social, 180),
    ...mapAddress(payload),
    societaryType,
    taxRegime: isSimples ? "SIMPLES_NACIONAL" : null,
    corporatePurpose: trimSlice(payload.cnae_fiscal_descricao, 4000),
    capitalSocial: typeof payload.capital_social === "number" ? payload.capital_social : null,
    administrator1,
    administrator2,
    stakeholders,
  };
}
