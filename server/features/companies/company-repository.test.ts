/**
 * @description Quadro societário da holding: criação de participações e limites de 100%.
 * @see server/features/companies/company-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idMocks);

import { createStakeholderRecord } from "./company-repository";
import { stakeholderInputSchema } from "./company-stakeholder";
import { createCompanyMockDb, stakeholder } from "./company-test-db";

describe("company-repository — participações", () => {
  beforeEach(() => vi.clearAllMocks());

  it("aceita um membro da família com 100%", async () => {
    const { db, insertValues } = createCompanyMockDb([]);
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await createStakeholderRecord({ companyId: "hold-1", personId: "p1", percentage: 100 } as never);
    expect(insertValues).toHaveBeenCalledTimes(1);
    expect(insertValues.mock.calls[0][0]).toMatchObject({ personId: "p1", externalName: null, percentage: "100.00" });
  });

  it("aceita não-membro informado pelo nome", async () => {
    const { db, insertValues } = createCompanyMockDb([]);
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await createStakeholderRecord({ companyId: "hold-1", externalName: "Investidor Externo", percentage: 30 } as never);
    expect(insertValues.mock.calls[0][0]).toMatchObject({ personId: null, externalName: "Investidor Externo", externalCpf: null });
  });

  it("aceita não-membro com CPF opcional normalizado", async () => {
    const { db, insertValues } = createCompanyMockDb([]);
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await createStakeholderRecord({
      companyId: "hold-1", externalName: "Investidor Externo", externalCpf: "529.982.247-25", percentage: 30,
    } as never);
    expect(insertValues.mock.calls[0][0]).toMatchObject({ personId: null, externalName: "Investidor Externo", externalCpf: "52998224725" });
  });

  it("rejeita CPF inválido no schema do sócio", () => {
    expect(stakeholderInputSchema.safeParse({
      companyId: "hold-1", externalName: "Investidor Externo", externalCpf: "111.111.111-11", percentage: 30,
    }).success).toBe(false);
  });

  it("rejeita quando a soma de membros e não-membros passa de 100%", async () => {
    const { db, insertValues } = createCompanyMockDb([stakeholder("s1", "70.00", "p1"), stakeholder("s2", "20.00", null, "Fundo Externo")]);
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(createStakeholderRecord({ companyId: "hold-1", personId: "p2", percentage: 20 } as never))
      .rejects.toThrow("soma das participações não pode passar de 100%");
    expect(insertValues).not.toHaveBeenCalled();
  });

  it("rejeita não-membro duplicado ignorando maiúsculas e espaços", async () => {
    const { db, insertValues } = createCompanyMockDb([stakeholder("s1", "50.00", null, "Fundo Externo")]);
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(createStakeholderRecord({ companyId: "hold-1", externalName: "  Fundo Externo ", percentage: 10 } as never))
      .rejects.toThrow("já participa da sociedade");
    expect(insertValues).not.toHaveBeenCalled();
  });

  it("exige membro ou não-membro (validação do schema)", () => {
    expect(stakeholderInputSchema.safeParse({ companyId: "hold-1", percentage: 10 }).success).toBe(false);
  });

  it("compara não-membro por nome sem acento, minúsculo e espaços únicos", async () => {
    const { db, insertValues } = createCompanyMockDb([stakeholder("s1", "10.00", null, "João  da Silva")]);
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(createStakeholderRecord({ companyId: "hold-1", externalName: "JOAO da Silva", percentage: 10 } as never))
      .rejects.toThrow("já participa da sociedade");
    expect(insertValues).not.toHaveBeenCalled();
  });
});
