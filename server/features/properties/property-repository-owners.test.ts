/**
 * @description Atualização e remoção de titularidades no property-repository.
 * @see server/features/properties/property-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idMocks);

import { removePropertyOwnerRecord, updatePropertyOwnerRecord } from "./property-repository";
import { createPropertyDb, makeOwner } from "./property-test-db";

describe("property-repository — atualização e remoção de titularidades", () => {
  beforeEach(() => vi.clearAllMocks());

  it("atualiza mantendo os campos não informados", async () => {
    const { db, setValues } = createPropertyDb({ currentOwnerRows: [makeOwner("p1", "40.00")], ownerRows: [makeOwner("p1", "40.00")] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await updatePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "own-p1" } as never);
    expect(setValues.mock.calls[0][0]).toEqual({ personId: "p1", companyId: null, ownershipPercentage: "40.00", rightType: "PROPRIEDADE" });
    await updatePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "own-p1", personId: "p2", ownershipPercentage: 25, rightType: "USUFRUTO" } as never);
    expect(setValues.mock.calls[1][0]).toEqual({ personId: "p2", companyId: null, ownershipPercentage: "25.00", rightType: "USUFRUTO" });
  });

  it("falha quando titularidade não existe ou é de outro imóvel", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ currentOwnerRows: [] }).db);
    await expect(updatePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "sumido" } as never)).rejects.toThrow("Titularidade não encontrada.");
    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ currentOwnerRows: [{ ...makeOwner("p1", "10.00"), propertyId: "imovel-2" }] }).db);
    await expect(updatePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "own-p1" } as never)).rejects.toThrow("Titularidade não encontrada.");
  });

  it("bloqueia membro duplicado, soma > 100%, sem dono ou dois donos", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ currentOwnerRows: [makeOwner("p1", "10.00")], ownerRows: [makeOwner("p1", "10.00"), makeOwner("p2", "10.00")] }).db);
    await expect(updatePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "own-p1", personId: "p2" } as never)).rejects.toThrow("Este membro já está vinculado a este imóvel.");

    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ currentOwnerRows: [makeOwner("p1", "40.00")], ownerRows: [makeOwner("p1", "40.00"), makeOwner("p2", "55.00")] }).db);
    await expect(updatePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "own-p1", ownershipPercentage: 50 } as never)).rejects.toThrow("soma das titularidades não pode passar de 100%");

    const single = createPropertyDb({ currentOwnerRows: [makeOwner("p1", "10.00")], ownerRows: [makeOwner("p1", "10.00")] });
    databaseMocks.requireDatabase.mockResolvedValue(single.db);
    await expect(updatePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "own-p1", personId: "" } as never)).rejects.toThrow("exatamente um dono");
    await expect(updatePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "own-p1", personId: "p1", companyId: "hold-1" } as never)).rejects.toThrow("exatamente um dono");
  });

  it("remove a titularidade ou falha quando não confere com o imóvel", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ removedRows: [{ id: "own-p1", propertyId: "imovel-1" }] }).db);
    await expect(removePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "own-p1" } as never)).resolves.toBe("own-p1");
    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ removedRows: [] }).db);
    await expect(removePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "sumido" } as never)).rejects.toThrow("Titularidade não encontrada.");
    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ removedRows: [{ id: "own-p1", propertyId: "imovel-2" }] }).db);
    await expect(removePropertyOwnerRecord({ propertyId: "imovel-1", ownerId: "own-p1" } as never)).rejects.toThrow("Titularidade não encontrada.");
  });
});
