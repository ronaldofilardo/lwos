/**
 * @description Cobre bloqueio de upload do IRPF de dependentes (Fase 8).
 * @see server/features/documents/dependent-irpf.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);

import { assertIrpfUploadAllowed } from "./dependent-irpf";
import { createDependentIrpfFakeDb } from "./dependent-irpf-test-db";

describe("assertIrpfUploadAllowed", () => {
  beforeEach(() => vi.clearAllMocks());

  it("não consulta pessoas quando o documento não é IRPF de pessoa", async () => {
    const { db } = createDependentIrpfFakeDb({});
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(
      assertIrpfUploadAllowed({ familyId: "fam-1", entityType: "IMOVEL", entityId: "imovel-1", category: "IPTU" })
    ).resolves.toBeUndefined();
    expect(db.select).not.toHaveBeenCalled();
  });

  it("permite o IRPF de quem não é dependente", async () => {
    const { db } = createDependentIrpfFakeDb({ peopleSelects: [[{ isDependent: false, vinculo: "FILHO" }]] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(
      assertIrpfUploadAllowed({ familyId: "fam-1", entityType: "PESSOA", entityId: "pessoa-1", category: "IRPF" })
    ).resolves.toBeUndefined();
  });

  it("permite o IRPF do titular mesmo marcado como dependente", async () => {
    const { db } = createDependentIrpfFakeDb({ peopleSelects: [[{ isDependent: true, vinculo: "TITULAR" }]] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(
      assertIrpfUploadAllowed({ familyId: "fam-1", entityType: "PESSOA", entityId: "pessoa-1", category: "IRPF" })
    ).resolves.toBeUndefined();
  });

  it("bloqueia o upload do IRPF de um dependente", async () => {
    const { db } = createDependentIrpfFakeDb({ peopleSelects: [[{ isDependent: true, vinculo: "FILHO" }]] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(
      assertIrpfUploadAllowed({ familyId: "fam-1", entityType: "PESSOA", entityId: "pessoa-2", category: "IRPF" })
    ).rejects.toThrow("O IRPF do dependente herda o IRPF do titular — upload bloqueado.");
  });
});
