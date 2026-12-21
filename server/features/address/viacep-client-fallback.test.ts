import { describe, expect, it, vi, beforeEach } from "vitest";
import { lookupAddressByCep } from "./viacep-client";

describe("lookupAddressByCep — fallback e campos ausentes", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("preenche campos ausentes do ViaCEP com string vazia", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce({
      ok: true,
      json: async () => ({ localidade: "Curitiba", uf: "pr" }),
    } as unknown as Response);

    const result = await lookupAddressByCep("80010-000");
    expect(result).toEqual({
      cep: "80010000",
      street: "",
      complement: "",
      district: "",
      city: "Curitiba",
      uf: "PR",
      source: "VIACEP",
    });
  });

  it("retorna null quando a BrasilAPI responde com erro HTTP", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ erro: "true" }),
      } as unknown as Response)
      .mockResolvedValueOnce({ ok: false, json: async () => ({}) } as unknown as Response);

    const result = await lookupAddressByCep("99999-999");
    expect(result).toBeNull();
  });

  it("preenche campos ausentes da BrasilAPI com string vazia", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ erro: true }),
      } as unknown as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ city: "Salvador", state: "ba" }),
      } as unknown as Response);

    const result = await lookupAddressByCep("40015-000");
    expect(result).toEqual({
      cep: "40015000",
      street: "",
      complement: "",
      district: "",
      city: "Salvador",
      uf: "BA",
      source: "BRASILAPI",
    });
  });
});
