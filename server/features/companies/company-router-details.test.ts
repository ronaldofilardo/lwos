/**
 * @description Upsert e leitura de detalhes da holding no companyRouter.
 * @see server/features/companies/company-router.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const repoMocks = vi.hoisted(() => ({
  createCompanyRecord: vi.fn(), createStakeholderRecord: vi.fn(), getCompanyPropertyLink: vi.fn(),
  getCompanyRecord: vi.fn(), listCompanyRecords: vi.fn(), listStakeholderRecords: vi.fn(),
  removeCompanyRecord: vi.fn(), removeStakeholderRecord: vi.fn(), updateStakeholderRecord: vi.fn(),
}));
const detailsMocks = vi.hoisted(() => ({ getCompanyDetailsRecord: vi.fn(), upsertCompanyDetailsRecord: vi.fn(), computePerShare: vi.fn() }));
const certidaoMocks = vi.hoisted(() => ({ ensureCertidoesForSubject: vi.fn(), listCertidaoRecords: vi.fn() }));
const docRequirementMocks = vi.hoisted(() => ({ reconcileEntityDocuments: vi.fn(), computeCompanyCategories: vi.fn() }));
const peopleMocks = vi.hoisted(() => ({ listPeopleByFamily: vi.fn() }));
const auditMocks = vi.hoisted(() => ({ recordAudit: vi.fn() }));
const brasilApiMocks = vi.hoisted(() => ({ fetchCompanyByCnpj: vi.fn() }));
const guardMocks = vi.hoisted(() => ({ assertPersonInFamily: vi.fn() }));

vi.mock("./company-repository", () => repoMocks);
vi.mock("./company-details-repository", () => detailsMocks);
vi.mock("../certidoes/certidao-repository", () => certidaoMocks);
vi.mock("../documents/document-requirements", () => docRequirementMocks);
vi.mock("../people/person-repository", () => peopleMocks);
vi.mock("../audit/audit-repository", () => auditMocks);
vi.mock("./brasilapi-client", () => brasilApiMocks);
vi.mock("../access/entity-guards", () => guardMocks);

import { companyRouter } from "./company-router";

const company = { id: "soc-1", familyId: "fam-1", legalName: "Holding Alpha", taxNumber: "11122233344", isOffshore: false };
const caller = (role = "SOCIO") => companyRouter.createCaller({ req: { ip: "1.1.1.1" } as never, res: {} as never, user: { id: 1, role } } as never);

describe("company-router detalhes da holding", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    repoMocks.getCompanyRecord.mockResolvedValue(company);
    repoMocks.getCompanyPropertyLink.mockResolvedValue({ propertyCount: 0, propertyValue: 0 });
    detailsMocks.upsertCompanyDetailsRecord.mockResolvedValue(undefined);
    docRequirementMocks.reconcileEntityDocuments.mockResolvedValue({ created: 0, removed: 0 });
    docRequirementMocks.computeCompanyCategories.mockReturnValue(["CONTRATO_SOCIAL"]);
    auditMocks.recordAudit.mockResolvedValue(undefined);
    guardMocks.assertPersonInFamily.mockResolvedValue(undefined);
  });

  it("salva os detalhes da holding e audita", async () => {
    await expect(caller().upsertDetails({ companyId: "soc-1", fields: { capitalSocial: 5000, jurisdiction: null } })).resolves.toEqual({ success: true });
    expect(detailsMocks.upsertCompanyDetailsRecord).toHaveBeenCalledWith({ companyId: "soc-1", fields: { capitalSocial: 5000, jurisdiction: null } });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "DETALHES_HOLDING_SALVOS", metadata: expect.objectContaining({ isOffshore: false, capitalSocial: 5000 }),
    }));
  });

  it("salva detalhes vazios e falha quando a sociedade não existe", async () => {
    await expect(caller().upsertDetails({ companyId: "soc-1", fields: {} })).resolves.toEqual({ success: true });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ metadata: expect.objectContaining({ capitalSocial: 0 }) }));
    repoMocks.getCompanyRecord.mockResolvedValue(null);
    await expect(caller().upsertDetails({ companyId: "sumida", fields: {} })).rejects.toThrow("Sociedade não encontrada.");
  });

  it("offshore exige jurisdição e identificador e recusa regime brasileiro", async () => {
    repoMocks.getCompanyRecord.mockResolvedValue({ ...company, isOffshore: true, taxNumber: null });
    await expect(caller().upsertDetails({ companyId: "soc-1", fields: {} })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    await expect(caller().upsertDetails({ companyId: "soc-1", fields: { jurisdiction: "BVI", companyNumber: null } })).rejects.toThrow("identificador estrangeiro");
    await expect(caller().upsertDetails({ companyId: "soc-1", fields: { jurisdiction: "BVI", companyNumber: "12345", taxRegime: "LUCRO_REAL" } })).rejects.toThrow("regime tributário brasileiro");
    await expect(caller().upsertDetails({ companyId: "soc-1", fields: { jurisdiction: "BVI", companyNumber: "12345" } })).resolves.toEqual({ success: true });
  });

  it("valida administradores e retorna ficha completa em getDetails", async () => {
    await caller().upsertDetails({ companyId: "soc-1", fields: { administrator1PersonId: "person-1", administrator2PersonId: "person-2" } });
    expect(guardMocks.assertPersonInFamily).toHaveBeenCalledWith("person-1", "fam-1");
    expect(guardMocks.assertPersonInFamily).toHaveBeenCalledWith("person-2", "fam-1");

    detailsMocks.getCompanyDetailsRecord.mockResolvedValue({ capitalSocial: "5000.00" });
    repoMocks.listStakeholderRecords.mockResolvedValue([
      { id: "st-1", personId: "p1", externalName: null, externalCpf: null, percentage: "60.00" },
      { id: "st-2", personId: null, externalName: "Investidor", externalCpf: "52998224725", percentage: "40.00" },
    ]);
    certidaoMocks.listCertidaoRecords.mockResolvedValue([]);
    peopleMocks.listPeopleByFamily.mockResolvedValue([{ id: "p1", fullName: "Ana Silva" }]);
    detailsMocks.computePerShare.mockReturnValue({ contabil: 5, patrimonial: null, mercado: null });
    const result = await caller().getDetails({ companyId: "soc-1" });
    expect(result.stakeholders.map(row => row.displayName)).toEqual(["Ana Silva", "Investidor"]);
    expect(result.people).toEqual([{ id: "p1", fullName: "Ana Silva" }]);
  });
});
