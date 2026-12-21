/**
 * @description Links de primeiro acesso e redefinição de senha no familyRouter.
 * @see server/features/families/family-router.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const familyRepoMocks = vi.hoisted(() => ({
  createFamilyRecord: vi.fn(), getFamilyRecord: vi.fn(), listFamilyRecords: vi.fn(),
  getDashboardData: vi.fn(), listStorageFiles: vi.fn(), getClientDashboardData: vi.fn(),
  getManagedWealth: vi.fn(), getClientManagedWealth: vi.fn(), listClientStorageFiles: vi.fn(),
  setProjectStatusRecord: vi.fn(),
}));
const timelineMocks = vi.hoisted(() => ({ getFamilyTimelineRecord: vi.fn() }));
const auditMocks = vi.hoisted(() => ({ recordAudit: vi.fn(), recordAuditSafe: vi.fn() }));
const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idsMocks = vi.hoisted(() => ({ createId: vi.fn() }));
const peopleMocks = vi.hoisted(() => ({ getPrimaryContact: vi.fn() }));
const alertMocks = vi.hoisted(() => ({ listProjectAlertLevels: vi.fn(), getConclusionBlockers: vi.fn() }));

vi.mock("./family-repository", () => familyRepoMocks);
vi.mock("./family-timeline-repository", () => timelineMocks);
vi.mock("../audit/audit-repository", () => auditMocks);
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idsMocks);
vi.mock("../people/person-repository", () => peopleMocks);
vi.mock("../alerts/project-alerts-repository", () => alertMocks);

import { createFamilyFakeDb, familyCaller, testTitular } from "./family-test-db";

describe("family-router links de acesso", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    idsMocks.createId.mockReturnValue("link-1");
    auditMocks.recordAuditSafe.mockResolvedValue(undefined);
    peopleMocks.getPrimaryContact.mockResolvedValue(testTitular);
  });

  it("recusa primeiro acesso se já há vínculo, sem titular ou sem CPF", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createFamilyFakeDb({ existingAccess: [{ id: "acc-1" }] }).db);
    await expect(familyCaller().generateFirstAccessLink({ familyId: "fam-1" })).rejects.toThrow("já possui acesso");

    databaseMocks.requireDatabase.mockResolvedValue(createFamilyFakeDb().db);
    peopleMocks.getPrimaryContact.mockResolvedValue(null);
    await expect(familyCaller().generateFirstAccessLink({ familyId: "fam-1" })).rejects.toThrow("Família sem titular");
    peopleMocks.getPrimaryContact.mockResolvedValue({ ...testTitular, taxId: null });
    await expect(familyCaller().generateFirstAccessLink({ familyId: "fam-1" })).rejects.toThrow("Titular sem CPF");
  });

  it("gera primeiro acesso com hash SHA-256 e bloqueia cliente", async () => {
    const fake = createFamilyFakeDb();
    databaseMocks.requireDatabase.mockResolvedValue(fake.db);
    const result = await familyCaller().generateFirstAccessLink({ familyId: "fam-1" });
    expect(result.fullName).toBe("Ana Silva");
    expect(fake.values).toHaveBeenCalledWith(expect.objectContaining({
      id: "link-1", familyId: "fam-1", personId: "p-1", createdBy: "7",
      tokenHash: expect.stringMatching(/^[a-f0-9]{64}$/),
    }));
    expect(auditMocks.recordAuditSafe).toHaveBeenCalledWith(expect.objectContaining({ action: "LINK_PRIMEIRO_ACESSO_GERADO" }));
    await expect(familyCaller("CLIENTE").generateFirstAccessLink({ familyId: "fam-1" })).rejects.toThrow("Permissão insuficiente.");
  });

  it("valida e gera link de redefinição de senha", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createFamilyFakeDb().db);
    await expect(familyCaller().generatePasswordResetLink({ familyId: "fam-1" })).rejects.toThrow("não possui acesso de cliente ativo");

    const fake = createFamilyFakeDb({ existingAccess: [{ id: "acc-1" }] });
    databaseMocks.requireDatabase.mockResolvedValue(fake.db);
    peopleMocks.getPrimaryContact.mockResolvedValue(null);
    await expect(familyCaller().generatePasswordResetLink({ familyId: "fam-1" })).rejects.toThrow("Família sem titular.");
    peopleMocks.getPrimaryContact.mockResolvedValue({ ...testTitular, taxId: "" });
    await expect(familyCaller().generatePasswordResetLink({ familyId: "fam-1" })).rejects.toThrow("Titular sem CPF");

    peopleMocks.getPrimaryContact.mockResolvedValue(testTitular);
    const result = await familyCaller().generatePasswordResetLink({ familyId: "fam-1" });
    expect(result.fullName).toBe("Ana Silva");
    expect(auditMocks.recordAuditSafe).toHaveBeenCalledWith(expect.objectContaining({ action: "LINK_REDEFINICAO_SENHA_GERADO" }));
  });
});
