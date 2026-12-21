/**
 * @description Cobre consultas, storageKey reversa e data-base de documentos.
 * @see server/features/documents/document-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idsMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idsMocks);

import {
  getDocumentRecord,
  getDocumentVersionByStorageKey,
  listDocumentRecords,
  listVersions,
  setDocumentReferenceDate,
} from "./document-repository";
import { createDocumentMockDb } from "./document-test-db";

describe("consultas de documentos", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lê um documento ou devolve null", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createDocumentMockDb({ documentRows: [{ id: "doc-1" }] }).db);
    await expect(getDocumentRecord("doc-1")).resolves.toEqual({ id: "doc-1" });
    databaseMocks.requireDatabase.mockResolvedValue(createDocumentMockDb({ documentRows: [] }).db);
    await expect(getDocumentRecord("doc-x")).resolves.toBeNull();
  });

  it("lista documentos da família e versões do documento", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createDocumentMockDb({ documentListRows: [{ id: "doc-1" }, { id: "doc-2" }] }).db);
    await expect(listDocumentRecords("fam-1")).resolves.toHaveLength(2);
    databaseMocks.requireDatabase.mockResolvedValue(createDocumentMockDb({ versionRows: [{ versionNumber: 2 }, { versionNumber: 1 }] }).db);
    await expect(listVersions("doc-1")).resolves.toHaveLength(2);
  });

  it("resolve a família a partir da storageKey ou devolve null", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createDocumentMockDb({ storageRows: [{ familyId: "fam-1", documentId: "doc-1" }] }).db);
    await expect(getDocumentVersionByStorageKey("fam-1/doc-1/1.bin")).resolves.toEqual({ familyId: "fam-1", documentId: "doc-1" });
    databaseMocks.requireDatabase.mockResolvedValue(createDocumentMockDb({ storageRows: [] }).db);
    await expect(getDocumentVersionByStorageKey("sumida")).resolves.toBeNull();
  });
});

describe("setDocumentReferenceDate", () => {
  beforeEach(() => vi.clearAllMocks());

  it("grava a data-base e atualiza o updatedAt do documento", async () => {
    const { db, setValues, updateWhere } = createDocumentMockDb({});
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await setDocumentReferenceDate("doc-bal-1", "2025-12-31");
    expect(setValues).toHaveBeenCalledWith(expect.objectContaining({ referenceDate: "2025-12-31", updatedAt: expect.any(Date) }));
    expect(updateWhere).toHaveBeenCalledTimes(1);
  });
});
