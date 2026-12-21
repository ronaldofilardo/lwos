/**
 * @description Cobre sincronização do IRPF do titular para dependentes (Fase 8).
 * @see server/features/documents/dependent-irpf.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);

import { syncDependentIrpfStatus } from "./dependent-irpf";
import { createDependentIrpfFakeDb } from "./dependent-irpf-test-db";

describe("syncDependentIrpfStatus", () => {
  beforeEach(() => vi.clearAllMocks());

  it("retorna 0 quando a família não tem titular", async () => {
    const { db } = createDependentIrpfFakeDb({ peopleSelects: [[]] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(syncDependentIrpfStatus("fam-1")).resolves.toBe(0);
    expect(db.update).not.toHaveBeenCalled();
  });

  it("retorna 0 quando o titular não tem IRPF", async () => {
    const { db } = createDependentIrpfFakeDb({
      peopleSelects: [[{ id: "titular-1" }]],
      documentSelects: [[]],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(syncDependentIrpfStatus("fam-1")).resolves.toBe(0);
    expect(db.update).not.toHaveBeenCalled();
  });

  it("retorna 0 quando a família não tem dependentes marcados", async () => {
    const { db } = createDependentIrpfFakeDb({
      peopleSelects: [[{ id: "titular-1" }], []],
      documentSelects: [[{ status: "VALIDADO" }]],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(syncDependentIrpfStatus("fam-1")).resolves.toBe(0);
    expect(db.update).not.toHaveBeenCalled();
  });

  it("espelha o status do IRPF titular nos dependentes e retorna a contagem", async () => {
    const { db, updateSet, returning } = createDependentIrpfFakeDb({
      peopleSelects: [[{ id: "titular-1" }], [{ id: "d1" }, { id: "d2" }]],
      documentSelects: [[{ status: "VALIDADO" }]],
      updated: [{ id: "doc-1" }, { id: "doc-2" }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(syncDependentIrpfStatus("fam-1")).resolves.toBe(2);
    expect(updateSet).toHaveBeenCalledWith({ status: "VALIDADO" });
    expect(returning).toHaveBeenCalledTimes(1);
  });
});
