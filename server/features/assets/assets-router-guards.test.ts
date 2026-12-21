/**
 * @description Cobre o assetRouter: exclusão, validação de responsável e permissões.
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

import { badRequest } from "../_shared/errors";
import { assetRouter } from "./assets-router";

const caller = (role = "SOCIO") => assetRouter.createCaller({
  req: { ip: "1.1.1.1" } as never, res: {} as never, user: { id: 7, role },
} as never);

const validInput = {
  familyId: "fam-1", category: "INVESTIMENTOS" as const,
  description: "Conta XP Investimentos", declaredValue: 150000, ownerPersonId: "p1",
};

describe("assetRouter — permissões e exclusão", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.requireRole.mockImplementation((_ctx: never, role: string) => ({ id: 7, role }));
    accessMocks.requirePermission.mockReturnValue({ id: 7 });
    accessMocks.assertFamilyAccess.mockResolvedValue(undefined);
    guardMocks.assertPersonInFamily.mockResolvedValue(undefined);
    auditMocks.recordAudit.mockResolvedValue(undefined);
    assetRepoMocks.getAssetRecord.mockResolvedValue({ id: "ativo-1", familyId: "fam-1" });
    assetRepoMocks.removeAssetRecord.mockResolvedValue({ archivedDocuments: 2 });
  });

  it("recusa responsável de outra família sem gravar", async () => {
    guardMocks.assertPersonInFamily.mockRejectedValue(badRequest("A pessoa informada não pertence a esta família."));
    await expect(caller().create(validInput)).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller().update({ ...validInput, assetId: "ativo-1" })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(assetRepoMocks.createAssetRecord).not.toHaveBeenCalled();
    expect(assetRepoMocks.updateAssetRecord).not.toHaveBeenCalled();
  });

  it("exclui ativo, audita com archivedDocuments", async () => {
    await expect(caller().remove({ familyId: "fam-1", assetId: "ativo-1" })).resolves.toEqual({ archivedDocuments: 2 });
    expect(assetRepoMocks.removeAssetRecord).toHaveBeenCalledWith("fam-1", "ativo-1");
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "ATIVO_EXCLUIDO", entityId: "ativo-1", metadata: { archivedDocuments: 2 },
    }));
  });

  it("exige papel de equipe para criar, atualizar e excluir", async () => {
    accessMocks.requireRole.mockImplementation(() => { throw new Error("Permissão insuficiente."); });
    accessMocks.requirePermission.mockImplementation(() => { throw new Error("Permissão insuficiente."); });
    await expect(caller("CLIENTE").create(validInput)).rejects.toThrow("Permissão insuficiente.");
    await expect(caller("CLIENTE").update({ ...validInput, assetId: "a1" })).rejects.toThrow("Permissão insuficiente.");
    await expect(caller("CLIENTE").remove({ familyId: "fam-1", assetId: "a1" })).rejects.toThrow("Permissão insuficiente.");
    expect(assetRepoMocks.createAssetRecord).not.toHaveBeenCalled();
    expect(assetRepoMocks.updateAssetRecord).not.toHaveBeenCalled();
    expect(assetRepoMocks.removeAssetRecord).not.toHaveBeenCalled();
  });
});
