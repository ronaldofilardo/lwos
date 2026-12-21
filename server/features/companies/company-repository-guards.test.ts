/**
 * @description Regras de atualização de participações e segurança Fase 0.
 * @see server/features/companies/company-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { SQL } from "drizzle-orm";
import { PgDialect } from "drizzle-orm/pg-core";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idMocks);

import {
  createCompanyRecord,
  createStakeholderRecord,
  removeStakeholderRecord,
  updateStakeholderRecord,
} from "./company-repository";
import { createCompanyMockDb, createFullCompanyDb, stakeholder } from "./company-test-db";

describe("company-repository — validações de atualização", () => {
  beforeEach(() => vi.clearAllMocks());

  it("falha quando a participação não existe ou é de outra sociedade", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createFullCompanyDb({ currentRows: [] }).db);
    await expect(updateStakeholderRecord({ companyId: "hold-1", stakeholderId: "sumido", percentage: 10 } as never)).rejects.toThrow("Participação não encontrada.");
    databaseMocks.requireDatabase.mockResolvedValue(createFullCompanyDb({ currentRows: [{ ...stakeholder("s1", "10.00", "p1"), companyId: "hold-2" }] }).db);
    await expect(updateStakeholderRecord({ companyId: "hold-1", stakeholderId: "s1", percentage: 10 } as never)).rejects.toThrow("Participação não encontrada.");
  });

  it("exige membro ou não-membro depois de limpar os dois", async () => {
    const { db, setValues } = createFullCompanyDb({
      currentRows: [stakeholder("s1", "10.00", null, "Fundo Externo")],
      stakeholderRows: [stakeholder("s1", "10.00", null, "Fundo Externo")],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(updateStakeholderRecord({ companyId: "hold-1", stakeholderId: "s1", personId: undefined, externalName: "   " } as never))
      .rejects.toThrow("Informe um membro da família ou o nome do não-membro.");
    expect(setValues).not.toHaveBeenCalled();
  });

  it("bloqueia membro ou não-membro já presentes e soma > 100%", async () => {
    const { db, setValues } = createFullCompanyDb({
      currentRows: [stakeholder("s1", "40.00", "p1")],
      stakeholderRows: [stakeholder("s1", "40.00", "p1"), stakeholder("s2", "55.00", "p2"), stakeholder("s3", "5.00", null, "Fundo Externo")],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(updateStakeholderRecord({ companyId: "hold-1", stakeholderId: "s1", personId: "p2" } as never)).rejects.toThrow("Este membro já participa da sociedade.");
    await expect(updateStakeholderRecord({ companyId: "hold-1", stakeholderId: "s1", personId: undefined, externalName: " fundo externo " } as never)).rejects.toThrow("Este não-membro já participa da sociedade.");
    await expect(updateStakeholderRecord({ companyId: "hold-1", stakeholderId: "s1", percentage: 50 } as never)).rejects.toThrow("soma das participações não pode passar de 100%");
    expect(setValues).not.toHaveBeenCalled();
  });
});

describe("company-repository — Fase 0 (segurança e consistência)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("remove participação filtrando por id E companyId no próprio DELETE", async () => {
    const { db, removeWhere } = createFullCompanyDb({ removedRows: [{ id: "s1", companyId: "hold-1" }] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await removeStakeholderRecord({ companyId: "hold-1", stakeholderId: "s1" });
    const condition = removeWhere.mock.calls[0][0] as SQL;
    const { sql, params } = new PgDialect().sqlToQuery(condition);
    expect(sql).toContain('"companyId"');
    expect(params).toEqual(["s1", "hold-1"]);
  });

  it("não apaga participação de outra sociedade", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createFullCompanyDb({ removedRows: [] }).db);
    await expect(removeStakeholderRecord({ companyId: "hold-1", stakeholderId: "s-de-outra" })).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("grava o CNPJ só com dígitos e recusa duplicidade com máscara", async () => {
    const fresh = createFullCompanyDb();
    databaseMocks.requireDatabase.mockResolvedValue(fresh.db);
    idMocks.createId.mockReturnValue("hold-10");
    await createCompanyRecord({ familyId: "fam-1", legalName: "Holding Delta", taxNumber: "12.345.678/0001-90", isOffshore: false } as never);
    expect(fresh.insertValues).toHaveBeenCalledWith(expect.objectContaining({ id: "hold-10", taxNumber: "12345678000190" }));

    const dup = createFullCompanyDb({ companyRows: [{ id: "hold-1", taxNumber: "12.345.678/0001-90" }] });
    databaseMocks.requireDatabase.mockResolvedValue(dup.db);
    await expect(createCompanyRecord({ familyId: "fam-1", legalName: "Holding Delta", taxNumber: "12345678000190", isOffshore: false } as never)).rejects.toMatchObject({ code: "CONFLICT" });
    expect(dup.insertValues).not.toHaveBeenCalled();
  });

  it("devolve erros de negócio tipados nas regras de participação", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createCompanyMockDb([stakeholder("s1", "90.00", "p1")]).db);
    await expect(createStakeholderRecord({ companyId: "hold-1", personId: "p2", percentage: 20 } as never)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    databaseMocks.requireDatabase.mockResolvedValue(createCompanyMockDb([stakeholder("s1", "10.00", "p1")]).db);
    await expect(createStakeholderRecord({ companyId: "hold-1", personId: "p1", percentage: 10 } as never)).rejects.toMatchObject({ code: "CONFLICT" });
  });
});
