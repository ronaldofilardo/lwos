import { beforeEach, describe, expect, it, vi } from "vitest";

const propertyRepoMocks = vi.hoisted(() => ({
  getPropertyRecord: vi.fn(),
  createPropertyRecord: vi.fn(),
  updatePropertyRecord: vi.fn(),
  removePropertyRecord: vi.fn(),
  listPropertyRecords: vi.fn(),
  listPropertyOwners: vi.fn(),
  addPropertyOwnerRecord: vi.fn(),
  updatePropertyOwnerRecord: vi.fn(),
  removePropertyOwnerRecord: vi.fn(),
}));
const accessMocks = vi.hoisted(() => ({ assertFamilyAccess: vi.fn() }));
const auditMocks = vi.hoisted(() => ({ recordAudit: vi.fn() }));

vi.mock("./property-repository", () => propertyRepoMocks);
vi.mock("../access/family-access", () => accessMocks);
vi.mock("../audit/audit-repository", () => auditMocks);

import { propertyRouter } from "./property-router";

const socioCaller = () =>
  propertyRouter.createCaller({
    req: {} as never,
    res: {} as never,
    user: { id: 1, role: "SOCIO" } as never,
    sessionJti: "jti-1",
  });

describe("propertyRouter erros tRPC tipados (V-006)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    propertyRepoMocks.getPropertyRecord.mockResolvedValue(null);
  });

  it("retorna NOT_FOUND ao atualizar imóvel inexistente", async () => {
    await expect(
      socioCaller().update({
        propertyId: "sumido",
        familyId: "fam-1",
        description: "Imóvel Teste",
        propertyCity: "São Paulo",
        hasRegistration: true,
        utility: "PENDENTE",
        encumbranceType: "PENDENTE",
      })
    ).rejects.toMatchObject({
      code: "NOT_FOUND",
      message: "Imóvel não encontrado.",
    });
  });

  it("retorna NOT_FOUND ao adicionar ou remover titularidade de imóvel inexistente", async () => {
    await expect(
      socioCaller().addOwner({
        propertyId: "sumido",
        personId: "p-1",
        ownershipPercentage: 50,
        rightType: "PROPRIEDADE",
      })
    ).rejects.toMatchObject({ code: "NOT_FOUND" });

    await expect(
      socioCaller().removeOwner({ propertyId: "sumido", ownerId: "o-1" })
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
