/**
 * @description Consultas do familyRouter por papel (equipe × cliente × admin).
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

import { familyRouter } from "./family-router";
import { createFamilyFakeDb, familyCaller, testFamily } from "./family-test-db";

describe("family-router consultas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    idsMocks.createId.mockReturnValue("id-1");
    familyRepoMocks.listFamilyRecords.mockResolvedValue([testFamily]);
    familyRepoMocks.getFamilyRecord.mockResolvedValue(testFamily);
    familyRepoMocks.getDashboardData.mockResolvedValue({ families: 3 });
    familyRepoMocks.listStorageFiles.mockResolvedValue(["doc.pdf"]);
    familyRepoMocks.getClientDashboardData.mockResolvedValue({ families: 1 });
    familyRepoMocks.listClientStorageFiles.mockResolvedValue(["meu.pdf"]);
    timelineMocks.getFamilyTimelineRecord.mockResolvedValue({ events: [] });
    alertMocks.listProjectAlertLevels.mockResolvedValue({});
    databaseMocks.requireDatabase.mockResolvedValue(createFamilyFakeDb().db);
  });

  it("lista famílias para equipe, anexa alertas e nega ADMIN", async () => {
    await expect(familyCaller("SOCIO").list()).resolves.toEqual([{ ...testFamily, alerts: "NENHUM" }]);
    alertMocks.listProjectAlertLevels.mockResolvedValue({ "fam-1": "VERMELHO" });
    await expect(familyCaller("SOCIO").list()).resolves.toEqual([{ ...testFamily, alerts: "VERMELHO" }]);
    await expect(familyCaller("ADMIN").list()).rejects.toThrow("Permissão insuficiente.");
    await expect(familyCaller("ADMIN").get({ familyId: "fam-1" })).rejects.toThrow("Permissão insuficiente.");
  });

  it("filtra famílias para cliente e nega sem vínculo ou sem autenticação", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createFamilyFakeDb({ accessRows: [{ familyId: "fam-1" }, { familyId: "fam-sumida" }] }).db);
    familyRepoMocks.getFamilyRecord.mockResolvedValueOnce(testFamily).mockResolvedValueOnce(null);
    await expect(familyCaller("CLIENTE").list()).resolves.toEqual([{ ...testFamily, alerts: "NENHUM" }]);

    databaseMocks.requireDatabase.mockResolvedValue(createFamilyFakeDb({ accessRows: [] }).db);
    await expect(familyCaller("CLIENTE").get({ familyId: "fam-2" })).rejects.toThrow("Acesso à família não autorizado.");
    const anon = familyRouter.createCaller({ req: {} as never, res: {} as never, user: null } as never);
    await expect(anon.list()).rejects.toThrow();
  });

  it("lê família, timeline, painel, arquivos e patrimônio conforme o papel", async () => {
    await expect(familyCaller().get({ familyId: "fam-1" })).resolves.toEqual(testFamily);
    await expect(familyCaller().timeline({ familyId: "fam-1" })).resolves.toEqual({ events: [] });
    await expect(familyCaller("CLIENTE").getDashboard()).resolves.toEqual({ families: 1 });
    await expect(familyCaller("SOCIO").getDashboard()).resolves.toEqual({ families: 3 });
    await expect(familyCaller("ADMIN").getDashboard()).rejects.toThrow("Permissão insuficiente.");
    await expect(familyCaller("CLIENTE").listStorage()).resolves.toEqual(["meu.pdf"]);
    await expect(familyCaller("SOCIO").listStorage()).resolves.toEqual(["doc.pdf"]);
    familyRepoMocks.getClientManagedWealth.mockResolvedValue({ total: 10 });
    familyRepoMocks.getManagedWealth.mockResolvedValue({ total: 99 });
    await expect(familyCaller("CLIENTE").getManagedWealth()).resolves.toEqual({ total: 10 });
    await expect(familyCaller("SOCIO").getManagedWealth()).resolves.toEqual({ total: 99 });
    await expect(familyCaller("ANALISTA").getDashboard()).rejects.toThrow("Permissão insuficiente.");
    await expect(familyCaller("ANALISTA").listStorage()).rejects.toThrow("Permissão insuficiente.");
    await expect(familyCaller("ANALISTA").getManagedWealth()).rejects.toThrow("Permissão insuficiente.");
  });
});
