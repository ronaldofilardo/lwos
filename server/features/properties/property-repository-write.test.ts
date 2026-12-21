/**
 * @description Criação, leitura, edição e exclusão de imóveis no property-repository.
 * @see server/features/properties/property-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idMocks);

import {
  createPropertyRecord, getPropertyRecord, listPropertyOwners, listPropertyRecords,
  removePropertyRecord, updatePropertyRecord,
} from "./property-repository";
import { createPropertyDb, makeOwner } from "./property-test-db";

describe("property-repository — imóveis e consultas", () => {
  beforeEach(() => vi.clearAllMocks());

  it("reaproveita imóvel existente e cria com/sem matrícula normalizando campos", async () => {
    const existing = createPropertyDb({ propertyLimitQueue: [[{ id: "imovel-7" }]] });
    databaseMocks.requireDatabase.mockResolvedValue(existing.db);
    await expect(createPropertyRecord({ familyId: "fam-1", description: "Casa de praia", propertyCity: "Paraty" } as never)).resolves.toBe("imovel-7");
    expect(existing.insertValues).not.toHaveBeenCalled();

    const withReg = createPropertyDb({ propertyLimitQueue: [[]] });
    databaseMocks.requireDatabase.mockResolvedValue(withReg.db);
    idMocks.createId.mockReturnValue("imovel-9");
    await expect(createPropertyRecord({
      familyId: "fam-1", description: "Apartamento", propertyCity: "São Paulo", hasRegistration: true,
      registrationNumber: "", alternativeDocType: "IPTU", noRegistrationReason: "sem motivo",
      registryCity: "", acquisitionDate: "", declaredValue: 100000,
    } as never)).resolves.toBe("imovel-9");
    expect(withReg.insertValues).toHaveBeenCalledWith(expect.objectContaining({
      id: "imovel-9", hasRegistration: true, registrationNumber: null, alternativeDocType: null,
      noRegistrationReason: null, irpfBalanceValue: "100000.00", marketValue: null,
    }));

    const noReg = createPropertyDb({ propertyLimitQueue: [[]] });
    databaseMocks.requireDatabase.mockResolvedValue(noReg.db);
    await createPropertyRecord({
      familyId: "fam-1", description: "Terreno", propertyCity: "Campinas", hasRegistration: false,
      registrationNumber: "123", alternativeDocType: "IPTU", noRegistrationReason: "Matrícula inexistente", marketValue: 50000,
    } as never);
    expect(noReg.insertValues).toHaveBeenCalledWith(expect.objectContaining({
      hasRegistration: false, registrationNumber: null, alternativeDocType: "IPTU", marketValue: "50000.00",
    }));
  });

  it("lista imóveis, lê um imóvel ou null e lista titulares", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ propertyRows: [{ id: "imovel-1" }] }).db);
    await expect(listPropertyRecords("fam-1")).resolves.toEqual([{ id: "imovel-1" }]);
    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ propertyLimitQueue: [[{ id: "imovel-1" }]] }).db);
    await expect(getPropertyRecord("imovel-1")).resolves.toEqual({ id: "imovel-1" });
    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ propertyLimitQueue: [[]] }).db);
    await expect(getPropertyRecord("imovel-x")).resolves.toBeNull();
    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ ownerRows: [makeOwner("p1", "100.00")] }).db);
    await expect(listPropertyOwners("imovel-1")).resolves.toHaveLength(1);
  });

  it("atualiza imóvel e bloqueia/executa exclusão conforme titularidades", async () => {
    const found = createPropertyDb({ propertyLimitQueue: [[{ id: "imovel-1" }]] });
    databaseMocks.requireDatabase.mockResolvedValue(found.db);
    await expect(updatePropertyRecord({
      propertyId: "imovel-1", description: "Casa Editada", propertyCity: "São Paulo", hasRegistration: true,
      hasLaudemio: false, utility: "PENDENTE", encumbranceType: "PENDENTE", declaredValue: 250000,
      kind: "URBANO", inscricaoImobiliaria: "12345", registryOfficeNumber: 12, registryUf: "SP", itbiRate: 3,
    } as never)).resolves.toEqual({ propertyId: "imovel-1" });
    expect(found.setValues).toHaveBeenCalledWith(expect.objectContaining({ irpfBalanceValue: "250000.00", itbiRate: "3.00", laudemioRate: null, rentValue: null }));

    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ propertyLimitQueue: [[]] }).db);
    await expect(updatePropertyRecord({ propertyId: "sumido", description: "X", propertyCity: "Y", hasRegistration: true, hasLaudemio: false, utility: "PENDENTE", encumbranceType: "PENDENTE" } as never))
      .rejects.toThrow("Imóvel não encontrado.");

    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ propertyLimitQueue: [[{ id: "imovel-1", familyId: "fam-1" }]], currentOwnerRows: [makeOwner("p1", "100.00")] }).db);
    await expect(removePropertyRecord("fam-1", "imovel-1")).rejects.toThrow("titularidades");

    const clean = createPropertyDb({ propertyLimitQueue: [[{ id: "imovel-1", familyId: "fam-1" }]], currentOwnerRows: [], documentRows: [{ id: "doc-1" }, { id: "doc-2" }] });
    databaseMocks.requireDatabase.mockResolvedValue(clean.db);
    await expect(removePropertyRecord("fam-1", "imovel-1")).resolves.toEqual({ archivedDocuments: 2 });
    expect(clean.remove).toHaveBeenCalled();
    expect(clean.setValues).toHaveBeenCalledWith({ status: "DISPENSADO" });

    databaseMocks.requireDatabase.mockResolvedValue(createPropertyDb({ propertyLimitQueue: [[]] }).db);
    await expect(removePropertyRecord("fam-1", "sumido")).rejects.toThrow("Imóvel não encontrado nesta família.");
  });
});
