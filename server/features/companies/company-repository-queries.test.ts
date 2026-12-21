/**
 * @description Escrita, consultas básicas e atualização/remoção de participações.
 * @see server/features/companies/company-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idMocks);

import {
  createCompanyRecord,
  getCompanyRecord,
  listCompanyRecords,
  listStakeholderRecords,
  removeStakeholderRecord,
  updateStakeholderRecord,
} from "./company-repository";
import { createFullCompanyDb, stakeholder } from "./company-test-db";

describe("company-repository — escrita e consultas básicas", () => {
  beforeEach(() => vi.clearAllMocks());

  it("cria a sociedade normalizando o CNPJ vazio", async () => {
    const { db, insertValues } = createFullCompanyDb();
    databaseMocks.requireDatabase.mockResolvedValue(db);
    idMocks.createId.mockReturnValue("hold-9");

    await expect(createCompanyRecord({ familyId: "fam-1", legalName: "Holding Beta", taxNumber: "", isOffshore: false } as never)).resolves.toBe("hold-9");
    expect(insertValues).toHaveBeenCalledWith(expect.objectContaining({ id: "hold-9", taxNumber: null, legalName: "Holding Beta", isOffshore: false }));
    await createCompanyRecord({ familyId: "fam-1", legalName: "Holding Gamma", taxNumber: "11122233344", isOffshore: true } as never);
    expect(insertValues.mock.calls[1][0]).toEqual(expect.objectContaining({ taxNumber: "11122233344", isOffshore: true }));
  });

  it("lê uma sociedade ou devolve null", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createFullCompanyDb({ companyRows: [{ id: "hold-1" }] }).db);
    await expect(getCompanyRecord("hold-1")).resolves.toEqual({ id: "hold-1" });
    databaseMocks.requireDatabase.mockResolvedValue(createFullCompanyDb({ companyRows: [] }).db);
    await expect(getCompanyRecord("hold-x")).resolves.toBeNull();
  });

  it("lista sociedades e participações da família", async () => {
    const { db } = createFullCompanyDb({ companyRows: [{ id: "hold-1" }], stakeholderRows: [stakeholder("s1", "10.00", "p1")] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(listCompanyRecords("fam-1")).resolves.toEqual([{ id: "hold-1", propertyCount: 0, propertyValue: 0 }]);
    await expect(listStakeholderRecords("hold-1")).resolves.toHaveLength(1);
  });

  it("leva para o card o valor dos imóveis e a contagem de titularidades", async () => {
    const { db } = createFullCompanyDb({
      companyRows: [{ id: "hold-1" }, { id: "hold-2" }],
      propertyOwnerRows: [{ companyId: "hold-1", propertyCount: 2, propertyValue: "750000.50" }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(listCompanyRecords("fam-1")).resolves.toEqual([
      { id: "hold-1", propertyCount: 2, propertyValue: 750000.5 },
      { id: "hold-2", propertyCount: 0, propertyValue: 0 },
    ]);
  });

  it("remove a participação devolvendo o id e falha se inexistente", async () => {
    const found = createFullCompanyDb({ removedRows: [{ id: "s1", companyId: "hold-1" }] });
    databaseMocks.requireDatabase.mockResolvedValue(found.db);
    await expect(removeStakeholderRecord({ companyId: "hold-1", stakeholderId: "s1" })).resolves.toBe("s1");
    expect(found.remove).toHaveBeenCalledTimes(1);

    databaseMocks.requireDatabase.mockResolvedValue(createFullCompanyDb({ removedRows: [] }).db);
    await expect(removeStakeholderRecord({ companyId: "hold-1", stakeholderId: "sumido" })).rejects.toThrow("Participação não encontrada.");
    databaseMocks.requireDatabase.mockResolvedValue(createFullCompanyDb({ removedRows: [{ id: "s1", companyId: "hold-2" }] }).db);
    await expect(removeStakeholderRecord({ companyId: "hold-1", stakeholderId: "s1" })).rejects.toThrow("Participação não encontrada.");
  });

  it("atualiza mantendo os campos não informados", async () => {
    const { db, setValues } = createFullCompanyDb({
      currentRows: [stakeholder("s1", "40.00", "p1")],
      stakeholderRows: [stakeholder("s1", "40.00", "p1"), stakeholder("s2", "10.00", "p2")],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await updateStakeholderRecord({ companyId: "hold-1", stakeholderId: "s1", externalName: "  Fundo Novo " } as never);
    expect(setValues.mock.calls[0][0]).toEqual({ personId: "p1", externalName: "Fundo Novo", percentage: "40.00" });
    await updateStakeholderRecord({ companyId: "hold-1", stakeholderId: "s1", percentage: 25 } as never);
    expect(setValues.mock.calls[1][0]).toEqual({ personId: "p1", externalName: null, percentage: "25.00" });
  });
});
