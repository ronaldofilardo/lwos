/**
 * @description Valida o limitador em memória compartilhado: teto por chave,
 * janela de tempo, isolamento entre chaves, reset global e evicção por teto
 * de chaves (MEMORY PRESSURE).
 * @see server/_core/rateLimit.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  RATE_LIMIT_MAX_KEYS,
  RateLimitError,
  checkRateLimit,
  resetRateLimit,
  resetRateLimits,
} from "./rateLimit";

const repeat = (count: number, action: (idx: number) => void) =>
  Array.from({ length: count }, (_, idx) => action(idx));

describe("rateLimit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimits();
  });

  it("bloqueia a tentativa acima do máximo na mesma janela", () => {
    repeat(10, () => checkRateLimit("login", 10));

    expect(() => checkRateLimit("login", 10)).toThrow(RateLimitError);
    expect(() => checkRateLimit("login", 10)).toThrow("Muitas tentativas. Tente novamente mais tarde.");
  });

  it("mantém contadores independentes por chave", () => {
    repeat(10, () => checkRateLimit("ip1", 10));

    expect(() => checkRateLimit("ip1", 10)).toThrow(RateLimitError);
    expect(() => checkRateLimit("ip2", 10)).not.toThrow();
  });

  it("reinicia a janela após windowMs", async () => {
    repeat(10, () => checkRateLimit("janela", 10, 50));
    expect(() => checkRateLimit("janela", 10, 50)).toThrow(RateLimitError);

    await new Promise((resolve) => setTimeout(resolve, 60));

    expect(() => checkRateLimit("janela", 10, 50)).not.toThrow();
  });

  it("resetRateLimit libera somente a chave informada", () => {
    repeat(10, () => checkRateLimit("a", 10));
    repeat(10, () => checkRateLimit("b", 10));

    resetRateLimit("a");

    expect(() => checkRateLimit("a", 10)).not.toThrow();
    expect(() => checkRateLimit("b", 10)).toThrow(RateLimitError);
  });

  it("resetRateLimits limpa todos os contadores", () => {
    repeat(10, () => checkRateLimit("a", 10));
    expect(() => checkRateLimit("a", 10)).toThrow(RateLimitError);

    resetRateLimits();

    expect(() => checkRateLimit("a", 10)).not.toThrow();
  });

  it("descarta a chave mais antiga quando excede RATE_LIMIT_MAX_KEYS", () => {
    repeat(10, () => checkRateLimit("antiga", 10));
    expect(() => checkRateLimit("antiga", 10)).toThrow(RateLimitError);

    repeat(RATE_LIMIT_MAX_KEYS, idx => checkRateLimit(`k${idx}`, 10));

    expect(() => checkRateLimit("antiga", 10)).not.toThrow();
  });
});
