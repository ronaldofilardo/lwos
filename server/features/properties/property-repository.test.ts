/**
 * @description Regras de criação de titularidade do imóvel (soma <= 100%, sem duplicidade).
 * @see server/features/properties/property-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idMocks);

import { addPropertyOwnerRecord, removePropertyOwnerRecord } from "./property-repository";
import { createSimplePropertyDb, makeOwner } from "./property-test-db";

describe("property-repository — titularidades", () => {
  beforeEach(() => vi.clearAllMocks());

  it("aceita o primeiro membro com 100% e completar 100% com segundo", async () => {
    const first = createSimplePropertyDb([]);
    databaseMocks.requireDatabase.mockResolvedValue(first.db);
    await addPropertyOwnerRecord({ propertyId: "imovel-1", personId: "p1", ownershipPercentage: 100, rightType: "PROPRIEDADE" } as never);
    expect(first.insertValues).toHaveBeenCalledTimes(1);

    const second = createSimplePropertyDb([makeOwner("p1", "60.00")]);
    databaseMocks.requireDatabase.mockResolvedValue(second.db);
    await addPropertyOwnerRecord({ propertyId: "imovel-1", personId: "p2", ownershipPercentage: 40, rightType: "USUFRUTO" } as never);
    expect(second.insertValues).toHaveBeenCalledTimes(1);
  });

  it("rejeita soma > 100% e membro duplicado", async () => {
    const over = createSimplePropertyDb([makeOwner("p1", "60.00")]);
    databaseMocks.requireDatabase.mockResolvedValue(over.db);
    await expect(addPropertyOwnerRecord({ propertyId: "imovel-1", personId: "p2", ownershipPercentage: 50, rightType: "PROPRIEDADE" } as never))
      .rejects.toThrow("soma das titularidades não pode passar de 100%");
    expect(over.insertValues).not.toHaveBeenCalled();

    const dup = createSimplePropertyDb([makeOwner("p1", "40.00")]);
    databaseMocks.requireDatabase.mockResolvedValue(dup.db);
    await expect(addPropertyOwnerRecord({ propertyId: "imovel-1", personId: "p1", ownershipPercentage: 10, rightType: "PROPRIEDADE" } as never))
      .rejects.toThrow("já está vinculado");
    expect(dup.insertValues).not.toHaveBeenCalled();
  });

  it("remove titularidade e aceita/rejeita sociedade duplicada", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createSimplePropertyDb([makeOwner("p1", "100.00")]).db);
    await expect(removePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "own-p1" } as never)).resolves.toBe("own-p1");

    const okCompany = createSimplePropertyDb([]);
    databaseMocks.requireDatabase.mockResolvedValue(okCompany.db);
    await addPropertyOwnerRecord({ propertyId: "imovel-1", companyId: "hold-1", ownershipPercentage: 100, rightType: "PROPRIEDADE" } as never);
    expect(okCompany.insertValues).toHaveBeenCalledWith(expect.objectContaining({ companyId: "hold-1", personId: null }));

    const dupCompany = createSimplePropertyDb([{ id: "own-hold", propertyId: "imovel-1", personId: null, companyId: "hold-1", ownershipPercentage: "40.00", rightType: "PROPRIEDADE" }]);
    databaseMocks.requireDatabase.mockResolvedValue(dupCompany.db);
    await expect(addPropertyOwnerRecord({ propertyId: "imovel-1", companyId: "hold-1", ownershipPercentage: 10, rightType: "PROPRIEDADE" } as never))
      .rejects.toThrow("já está vinculado");
  });
});
