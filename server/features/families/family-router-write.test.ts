/**
 * @description Criação de família, concessão de acesso e status do projeto no familyRouter.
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

import { createFamilyFakeDb, familyCaller } from "./family-test-db";

describe("family-router criação e acesso do cliente", () => {
  const input = { name: "Projeto Novo", objectives: ["PROTECAO_PATRIMONIAL"] };
  beforeEach(() => {
    vi.clearAllMocks();
    idsMocks.createId.mockReturnValue("id-1");
    familyRepoMocks.createFamilyRecord.mockResolvedValue({ familyId: "fam-9" });
    auditMocks.recordAudit.mockResolvedValue(undefined);
    auditMocks.recordAuditSafe.mockResolvedValue(undefined);
    databaseMocks.requireDatabase.mockResolvedValue(createFamilyFakeDb().db);
  });

  it("cria a família, audita e bloqueia cliente", async () => {
    await expect(familyCaller().create(input as never)).resolves.toEqual({ familyId: "fam-9" });
    expect(auditMocks.recordAuditSafe).toHaveBeenCalledWith(expect.objectContaining({ action: "FAMILIA_CRIADA", entityId: "fam-9", actorUserId: 7 }));
    await expect(familyCaller("CLIENTE").create(input as never)).rejects.toThrow("Permissão insuficiente.");
  });

  it("concede acesso ao cliente exigindo sócio", async () => {
    const fake = createFamilyFakeDb();
    databaseMocks.requireDatabase.mockResolvedValue(fake.db);
    await expect(familyCaller().grantClientAccess({ familyId: "fam-1", userId: 42 })).resolves.toEqual({ success: true });
    expect(fake.onConflictDoNothing).toHaveBeenCalled();
    expect(auditMocks.recordAuditSafe).toHaveBeenCalledWith(expect.objectContaining({ action: "ACESSO_CLIENTE_CONCEDIDO" }));
    await expect(familyCaller("ANALISTA").grantClientAccess({ familyId: "fam-1", userId: 42 })).rejects.toThrow("Permissão insuficiente.");
  });
});

describe("family-router status do projeto (Fase 9)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    alertMocks.getConclusionBlockers.mockResolvedValue([]);
    familyRepoMocks.setProjectStatusRecord.mockResolvedValue({ familyId: "fam-1", status: "CONCLUIDO" });
    databaseMocks.requireDatabase.mockResolvedValue(createFamilyFakeDb().db);
  });

  it("bloqueia conclusão com gravame pendente e conclui com justificativa", async () => {
    alertMocks.getConclusionBlockers.mockResolvedValue(["Imóvel «Casa» com gravame Pendente"]);
    await expect(familyCaller().updateStatus({ familyId: "fam-1", status: "CONCLUIDO" })).rejects.toThrow("O projeto não pode ser concluído");
    alertMocks.getConclusionBlockers.mockResolvedValue([]);
    await expect(familyCaller().updateStatus({ familyId: "fam-1", status: "CONCLUIDO", justification: "ok" })).resolves.toEqual({ success: true, status: "CONCLUIDO" });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "PROJETO_STATUS_ATUALIZADO" }));
  });

  it("permite suspensão sem gate, bloqueia cliente e recusa enum inválido", async () => {
    await expect(familyCaller().updateStatus({ familyId: "fam-1", status: "SUSPENSO" })).resolves.toEqual({ success: true, status: "SUSPENSO" });
    expect(alertMocks.getConclusionBlockers).not.toHaveBeenCalled();
    await expect(familyCaller("CLIENTE").updateStatus({ familyId: "fam-1", status: "CONCLUIDO" })).rejects.toThrow("Permissão insuficiente.");
    await expect(familyCaller().updateStatus({ familyId: "fam-1", status: "EM_ANALISE" })).rejects.toThrow();
  });
});
