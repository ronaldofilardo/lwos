/**
 * @description Cobre consulta e atualização de certidões.
 * @see server/features/certidoes/certidao-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idsMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idsMocks);

import { getCertidaoRecord, listCertidaoRecords, updateCertidaoRecord } from "./certidao-repository";
import { createCertidaoMockDb } from "./certidao-test-db";

describe("consulta e atualização de certidões", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lê uma certidão ou devolve null", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createCertidaoMockDb({ certidaoRows: [{ id: "cert-1", status: "PENDENTE" }] }).db);
    await expect(getCertidaoRecord("cert-1")).resolves.toMatchObject({ id: "cert-1" });
    databaseMocks.requireDatabase.mockResolvedValue(createCertidaoMockDb({ certidaoRows: [] }).db);
    await expect(getCertidaoRecord("cert-x")).resolves.toBeNull();
  });

  it("lista vazia quando a família não tem certidões", async () => {
    const { db } = createCertidaoMockDb({ certidaoRows: [] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(listCertidaoRecords("fam-1")).resolves.toEqual([]);
    expect(db.select).toHaveBeenCalledTimes(1);
  });

  it("lista sem documentos anexados pula a consulta de arquivos", async () => {
    const { db } = createCertidaoMockDb({
      certidaoRows: [{ id: "cert-1", subjectId: "p-1", documentId: null }],
      peopleRows: [{ id: "p-1", name: "Ana" }],
      companyRows: [],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    const rows = await listCertidaoRecords("fam-1");
    expect(rows).toEqual([expect.objectContaining({ id: "cert-1", subjectName: "Ana", documentCurrentVersion: 0, documentUpdatedAt: null })]);
    expect(db.select).toHaveBeenCalledTimes(3);
  });

  it("combina nomes, versão do documento e fallback para sujeito desconhecido", async () => {
    const updatedAt = new Date("2026-03-01T10:00:00.000Z");
    const { db } = createCertidaoMockDb({
      certidaoRows: [
        { id: "cert-1", subjectId: "s-1", documentId: "doc-1" },
        { id: "cert-2", subjectId: "p-sumido", documentId: "doc-sumido" },
        { id: "cert-3", subjectId: null, documentId: null },
      ],
      peopleRows: [{ id: "p-1", name: "Ana" }],
      companyRows: [{ id: "s-1", name: "Holding Alpha" }],
      documentRows: [{ id: "doc-1", currentVersion: 3, updatedAt }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    const rows = await listCertidaoRecords("fam-1");
    expect(rows).toHaveLength(3);
    expect(rows[0]).toMatchObject({ subjectName: "Holding Alpha", documentCurrentVersion: 3, documentUpdatedAt: updatedAt });
    expect(rows[1]).toMatchObject({ subjectName: null, documentCurrentVersion: 0, documentUpdatedAt: null });
    expect(rows[2]).toMatchObject({ subjectName: null, documentCurrentVersion: 0, documentUpdatedAt: null });
  });

  it("atualiza apenas o status mantendo o validUntil atual", async () => {
    const { db, set } = createCertidaoMockDb({ certidaoRows: [{ id: "cert-1", status: "PENDENTE", validUntil: "2026-12-31" }] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    const current = await updateCertidaoRecord({ certidaoId: "cert-1", status: "VALIDADO" });
    expect(current).toMatchObject({ id: "cert-1", status: "PENDENTE" });
    expect(set.mock.calls[0][0]).toEqual(expect.objectContaining({ status: "VALIDADO", validUntil: "2026-12-31" }));
  });

  it("normaliza validUntil vazio para null e aceita data nova", async () => {
    const { db, set } = createCertidaoMockDb({ certidaoRows: [{ id: "cert-1", status: "VALIDADO", validUntil: null }] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await updateCertidaoRecord({ certidaoId: "cert-1", validUntil: "" });
    expect(set.mock.calls[0][0]).toEqual(expect.objectContaining({ validUntil: null, status: "VALIDADO" }));
    await updateCertidaoRecord({ certidaoId: "cert-1", status: "DISPENSADO", validUntil: "2030-01-01" });
    expect(set.mock.calls[1][0]).toEqual(expect.objectContaining({ status: "DISPENSADO", validUntil: "2030-01-01" }));
  });

  it("falha quando a certidão não existe", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createCertidaoMockDb({ certidaoRows: [] }).db);
    await expect(updateCertidaoRecord({ certidaoId: "cert-x" })).rejects.toThrow("Certidão não encontrada.");
  });
});
