/**
 * @description Cobre o assetRouter: listagem, criação e atualização com auditoria.
 * @see server/features/assets/assets-router.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const assetRepoMocks = vi.hoisted(() => ({
  createAssetRecord: vi.fn(), getAssetRecord: vi.fn(), listAssetRecords: vi.fn(),
  removeAssetRecord: vi.fn(), updateAssetRecord: vi.fn(),
}));
const auditMocks = vi.hoisted(() => ({ recordAudit: vi.fn() }));
const guardMocks = vi.hoisted(() => ({ assertPersonInFamily: vi.fn() }));
const accessMocks = vi.hoisted(() => ({
  assertFamilyAccess: vi.fn(), requireRole: vi.fn(), requirePermission: vi.fn(),
}));

vi.mock("./assets-repository", () => assetRepoMocks);
vi.mock("../audit/audit-repository", () => auditMocks);
vi.mock("../access/entity-guards", () => guardMocks);
vi.mock("../access/family-access", () => ({ assertFamilyAccess: accessMocks.assertFamilyAccess }));
vi.mock("../access/authorization", () => ({ requireRole: accessMocks.requireRole, requirePermission: accessMocks.requirePermission }));

import { assetRouter } from "./assets-router";

const caller = (role = "SOCIO") => assetRouter.createCaller({
  req: { ip: "1.1.1.1" } as never, res: {} as never, user: { id: 7, role },
} as never);

const validInput = {
  familyId: "fam-1", category: "INVESTIMENTOS" as const,
  description: "Conta XP Investimentos", declaredValue: 150000, ownerPersonId: "p1",
};

describe("assetRouter", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.requireRole.mockImplementation((_ctx: never, role: string) => ({ id: 7, role }));
    accessMocks.requirePermission.mockReturnValue({ id: 7 });
    accessMocks.assertFamilyAccess.mockResolvedValue(undefined);
    guardMocks.assertPersonInFamily.mockResolvedValue(undefined);
    auditMocks.recordAudit.mockResolvedValue(undefined);
    assetRepoMocks.listAssetRecords.mockResolvedValue([{ id: "ativo-1" }]);
    assetRepoMocks.getAssetRecord.mockResolvedValue({ id: "ativo-1", familyId: "fam-1" });
    assetRepoMocks.createAssetRecord.mockResolvedValue("ativo-9");
    assetRepoMocks.updateAssetRecord.mockResolvedValue({ assetId: "ativo-1" });
  });

  it("lista ativos após verificar acesso à família", async () => {
    await expect(caller().list({ familyId: "fam-1" })).resolves.toEqual([{ id: "ativo-1" }]);
    expect(accessMocks.assertFamilyAccess).toHaveBeenCalledWith(expect.anything(), "fam-1");
  });

  it("cria ativo e audita ATIVO_CRIADO", async () => {
    await expect(caller().create(validInput)).resolves.toEqual({ assetId: "ativo-9" });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "ATIVO_CRIADO", entityType: "ATIVO", entityId: "ativo-9", actorUserId: 7,
      familyId: "fam-1", metadata: expect.objectContaining({ category: "INVESTIMENTOS" }),
    }));
  });

  it("atualiza ativo e audita ATIVO_ATUALIZADO", async () => {
    await expect(caller().update({ ...validInput, assetId: "ativo-1" })).resolves.toEqual({ assetId: "ativo-1" });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "ATIVO_ATUALIZADO", entityId: "ativo-1",
    }));
    assetRepoMocks.getAssetRecord.mockResolvedValue(null);
    await expect(caller().update({ ...validInput, assetId: "sumido" })).rejects.toMatchObject({
      code: "NOT_FOUND", message: "Ativo não encontrado.",
    });
  });

  it("valida que o responsável pertence à família ao criar e atualizar", async () => {
    await caller().create(validInput);
    expect(guardMocks.assertPersonInFamily).toHaveBeenCalledWith("p1", "fam-1");
    guardMocks.assertPersonInFamily.mockClear();
    await caller().update({ ...validInput, assetId: "ativo-1" });
    expect(guardMocks.assertPersonInFamily).toHaveBeenCalledWith("p1", "fam-1");
  });
});
