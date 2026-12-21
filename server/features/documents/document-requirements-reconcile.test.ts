/**
 * @description Reconciliação de requisitos por entidade e por família (Fase 8).
 * @see server/features/documents/document-requirements.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idsMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idsMocks);

import { computeCompanyCategories, reconcileEntityDocuments, reconcileFamilyDocumentRequirements } from "./document-requirements";
import { createRequirementDb } from "./document-requirements-test-db";
import { computePersonCategories } from "./person-document-categories";

describe("reconcileEntityDocuments", () => {
  beforeEach(() => vi.clearAllMocks());

  it("retorna vazio quando a entidade não tem categorias nem pendências", async () => {
    const { db, insertValues, deleteWhere } = createRequirementDb({});
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(reconcileEntityDocuments({ familyId: "fam-1", entityType: "ATIVO", entityId: "a-1", categories: [] }))
      .resolves.toEqual({ created: 0, removed: 0 });
    expect(insertValues).not.toHaveBeenCalled();
    expect(deleteWhere).not.toHaveBeenCalled();
  });

  it("sem categorias, remove só pendências sem arquivo", async () => {
    const { db, deleteWhere } = createRequirementDb({
      existingDocs: [
        { id: "d1", category: "Comprovação de titularidade", status: "PENDENTE", currentVersion: 0 },
        { id: "d2", category: "Outro", status: "RECEBIDO_EM_ANALISE", currentVersion: 1 },
      ],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(reconcileEntityDocuments({ familyId: "fam-1", entityType: "ATIVO", entityId: "a-1", categories: [] }))
      .resolves.toEqual({ created: 0, removed: 1 });
    expect(deleteWhere).toHaveBeenCalledTimes(1);
  });

  it("cria só as categorias faltantes e deduplica o pedido", async () => {
    const { db, insertValues } = createRequirementDb({
      existingDocs: [{ id: "d1", category: "CPF/RG ou CNH", status: "PENDENTE", currentVersion: 0 }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    idsMocks.createId.mockReturnValue("req-1");
    await expect(reconcileEntityDocuments({ familyId: "fam-1", entityType: "PESSOA", entityId: "p-1", categories: ["CPF/RG ou CNH", "IRPF", "IRPF"] }))
      .resolves.toEqual({ created: 1, removed: 0 });
    expect(insertValues).toHaveBeenCalledWith([expect.objectContaining({ id: "req-1", category: "IRPF", status: "PENDENTE", currentVersion: 0 })]);
    expect(db.delete).not.toHaveBeenCalled();
  });

  it("é idempotente quando tudo já existe e remove só pendências obsoletas sem arquivo", async () => {
    const same = createRequirementDb({
      existingDocs: [
        { id: "d1", category: "RG", status: "PENDENTE", currentVersion: 0 },
        { id: "d2", category: "CPF", status: "VALIDADO", currentVersion: 1 },
      ],
    });
    databaseMocks.requireDatabase.mockResolvedValue(same.db);
    await expect(reconcileEntityDocuments({ familyId: "fam-1", entityType: "PESSOA", entityId: "p-1", categories: ["RG", "CPF"] }))
      .resolves.toEqual({ created: 0, removed: 0 });

    const stale = createRequirementDb({
      existingDocs: [
        { id: "stale", category: "Certidão de casamento/UE", status: "PENDENTE", currentVersion: 0 },
        { id: "anexado", category: "IPTU ou ITR", status: "PENDENTE", currentVersion: 2 },
        { id: "validado", category: "Contrato social", status: "VALIDADO", currentVersion: 1 },
      ],
    });
    databaseMocks.requireDatabase.mockResolvedValue(stale.db);
    idsMocks.createId.mockReturnValue("req-new");
    await expect(reconcileEntityDocuments({ familyId: "fam-1", entityType: "PESSOA", entityId: "p-1", categories: ["IRPF"] }))
      .resolves.toEqual({ created: 1, removed: 1 });
    expect(stale.db.delete).toHaveBeenCalledTimes(1);
  });
});

describe("reconcileFamilyDocumentRequirements", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    idsMocks.createId.mockImplementation(() => `req-${Math.random().toString(36).slice(2, 8)}`);
  });

  it("gera requisitos de pessoas, imóveis e sociedades (ativos não geram)", async () => {
    const { db, insertValues } = createRequirementDb({
      existingDocs: [],
      peopleRows: [{ id: "p-1", vinculo: "TITULAR", civilStatus: "CASADO" }],
      propertyRows: [{ id: "im-1", kind: "URBANO", hasRegistration: true }, { id: "im-2", kind: null, hasRegistration: false }],
      companyRows: [{ id: "soc-1", isOffshore: false }],
      detailRows: [{ companyId: "soc-1", societaryType: "LTDA" }],
      assetRows: [{ id: "ativo-1" }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    const result = await reconcileFamilyDocumentRequirements("fam-1");
    expect(insertValues).toHaveBeenCalledTimes(4);
    const payloads = insertValues.mock.calls.map(([rows]) => rows as Record<string, unknown>[]);
    const categoriesOf = (entityType: string, entityId: string) =>
      payloads.find(rows => rows[0]?.entityType === entityType && rows[0]?.entityId === entityId)!.map(row => row.category);
    const expectedPerson = computePersonCategories({ vinculo: "TITULAR", civilStatus: "CASADO" });
    expect(categoriesOf("PESSOA", "p-1")).toEqual(expectedPerson);
    expect(categoriesOf("IMOVEL", "im-1")).toEqual(["IPTU", "Matrícula atualizada"]);
    expect(categoriesOf("IMOVEL", "im-2")).toEqual(["Escritura ou contrato de compra e venda", "IPTU ou ITR"]);
    expect(categoriesOf("SOCIEDADE", "soc-1")).toEqual([...computeCompanyCategories({ societaryType: "LTDA" })]);
    expect(result).toEqual({ created: expectedPerson.length + 10, removed: 0 });
  });

  it("retorna zero para família sem entidades", async () => {
    const { db, insertValues } = createRequirementDb({ peopleRows: [], propertyRows: [], companyRows: [], assetRows: [] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(reconcileFamilyDocumentRequirements("fam-vazia")).resolves.toEqual({ created: 0, removed: 0 });
    expect(insertValues).not.toHaveBeenCalled();
  });
});
