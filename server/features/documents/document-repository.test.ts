/**
 * @description Cobre criação e find-or-create do repositório de documentos.
 * @see server/features/documents/document-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idsMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idsMocks);

import { createDocumentRecord, findOrCreateDocumentRecord } from "./document-repository";
import { createDocumentMockDb } from "./document-test-db";

describe("createDocumentRecord", () => {
  beforeEach(() => vi.clearAllMocks());

  it("normaliza validUntil vazio para null e devolve o id gerado", async () => {
    const { db, insertValues } = createDocumentMockDb({});
    databaseMocks.requireDatabase.mockResolvedValue(db);
    idsMocks.createId.mockReturnValue("doc-1");

    await expect(createDocumentRecord({
      familyId: "fam-1", entityType: "PESSOA", entityId: "p-1",
      category: "RG", status: "PENDENTE", currentVersion: 0, validUntil: "",
    } as never)).resolves.toBe("doc-1");
    expect(insertValues).toHaveBeenCalledWith(expect.objectContaining({ id: "doc-1", validUntil: null, category: "RG" }));
  });

  it("mantém a data de validade informada", async () => {
    const { db, insertValues } = createDocumentMockDb({});
    databaseMocks.requireDatabase.mockResolvedValue(db);
    idsMocks.createId.mockReturnValue("doc-2");

    await createDocumentRecord({
      familyId: "fam-1", entityType: "PESSOA", entityId: "p-1",
      category: "Certidão", status: "PENDENTE", currentVersion: 0, validUntil: "2030-01-01",
    } as never);
    expect(insertValues).toHaveBeenCalledWith(expect.objectContaining({ validUntil: "2030-01-01" }));
  });
});

describe("findOrCreateDocumentRecord", () => {
  beforeEach(() => vi.clearAllMocks());

  it("reaproveita o requisito existente sem inserir de novo", async () => {
    const { db, insertValues } = createDocumentMockDb({ documentLookup: [{ id: "doc-7" }] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(findOrCreateDocumentRecord({
      familyId: "fam-1", entityType: "PESSOA", entityId: "p-1", category: "RG",
    })).resolves.toBe("doc-7");
    expect(insertValues).not.toHaveBeenCalled();
  });

  it("cria o requisito quando a categoria ainda não existe", async () => {
    const { db, insertValues } = createDocumentMockDb({ documentLookup: [] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    idsMocks.createId.mockReturnValue("doc-9");
    await expect(findOrCreateDocumentRecord({
      familyId: "fam-1", entityType: "PESSOA", entityId: "p-1", category: "Certidão de estado civil",
    })).resolves.toBe("doc-9");
    expect(insertValues).toHaveBeenCalledWith(expect.objectContaining({
      id: "doc-9", category: "Certidão de estado civil", status: "PENDENTE",
    }));
  });
});
