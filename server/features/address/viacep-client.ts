import type {
  AddressLookupResult,
  BrasilApiCepResponse,
  ViaCepResponse,
} from "./viacep-types";

const TIMEOUT_MS = 4000;
const USER_AGENT = "LWOS-App/1.0 (Family Office Platform; contato@lucathi.com.br)";

function sanitizeCep(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  return digits.length === 8 ? digits : null;
}

async function fetchWithTimeout(url: string, timeoutMs: number, headers?: Record<string, string>): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, headers });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchFromViaCep(cleanCep: string): Promise<AddressLookupResult | null> {
  try {
    const url = `https://viacep.com.br/ws/${cleanCep}/json/`;
    const response = await fetchWithTimeout(url, TIMEOUT_MS);
    if (!response.ok) return null;

    const payload = (await response.json()) as ViaCepResponse;
    if (payload.erro === true || payload.erro === "true") return null;

    return {
      cep: cleanCep,
      street: (payload.logradouro ?? "").trim(),
      complement: (payload.complemento ?? "").trim(),
      district: (payload.bairro ?? "").trim(),
      city: (payload.localidade ?? "").trim(),
      uf: (payload.uf ?? "").trim().toUpperCase(),
      source: "VIACEP",
    };
  } catch {
    return null;
  }
}

async function fetchFromBrasilApi(cleanCep: string): Promise<AddressLookupResult | null> {
  try {
    const url = `https://brasilapi.com.br/api/cep/v1/${cleanCep}`;
    const response = await fetchWithTimeout(url, TIMEOUT_MS, { "User-Agent": USER_AGENT });
    if (!response.ok) return null;

    const payload = (await response.json()) as BrasilApiCepResponse;
    return {
      cep: cleanCep,
      street: (payload.street ?? "").trim(),
      complement: "",
      district: (payload.neighborhood ?? "").trim(),
      city: (payload.city ?? "").trim(),
      uf: (payload.state ?? "").trim().toUpperCase(),
      source: "BRASILAPI",
    };
  } catch {
    return null;
  }
}

export async function lookupAddressByCep(rawCep: string): Promise<AddressLookupResult | null> {
  const cleanCep = sanitizeCep(rawCep);
  if (!cleanCep) return null;

  const viaCepResult = await fetchFromViaCep(cleanCep);
  if (viaCepResult) return viaCepResult;

  return fetchFromBrasilApi(cleanCep);
}
