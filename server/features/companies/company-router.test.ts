/**
 * @description Consultas do companyRouter (list, stakeholders, getDetails).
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

describe("company-router consultas", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    repoMocks.getCompanyRecord.mockResolvedValue(company);
    repoMocks.listCompanyRecords.mockResolvedValue([company]);
    repoMocks.listStakeholderRecords.mockResolvedValue([]);
    repoMocks.getCompanyPropertyLink.mockResolvedValue({ propertyCount: 0, propertyValue: 0 });
    certidaoMocks.listCertidaoRecords.mockResolvedValue([]);
    peopleMocks.listPeopleByFamily.mockResolvedValue([]);
    detailsMocks.getCompanyDetailsRecord.mockResolvedValue(null);
    detailsMocks.computePerShare.mockReturnValue(0);
  });

  it("lista as sociedades da família e resolve stakeholders pela sociedade", async () => {
    await expect(caller().list({ familyId: "fam-1" })).resolves.toEqual([company]);
    expect(repoMocks.listCompanyRecords).toHaveBeenCalledWith("fam-1");
    repoMocks.listStakeholderRecords.mockResolvedValue([{ id: "st-1" }]);
    await expect(caller().stakeholders({ companyId: "soc-1" })).resolves.toEqual([{ id: "st-1" }]);
    expect(repoMocks.getCompanyRecord).toHaveBeenCalledWith("soc-1");
    expect(repoMocks.listStakeholderRecords).toHaveBeenCalledWith("soc-1");
  });

  it("falha quando a sociedade consultada não existe", async () => {
    repoMocks.getCompanyRecord.mockResolvedValue(null);
    await expect(caller().stakeholders({ companyId: "sumida" })).rejects.toThrow("Sociedade não encontrada.");
    await expect(caller().stakeholders({ companyId: "sumida" })).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(repoMocks.listStakeholderRecords).not.toHaveBeenCalled();
  });

  it("monta os detalhes com nomes, certidões filtradas e perShare", async () => {
    detailsMocks.getCompanyDetailsRecord.mockResolvedValue({ capitalSocial: 1000 });
    detailsMocks.computePerShare.mockReturnValue(10);
    certidaoMocks.listCertidaoRecords.mockResolvedValue([
      { id: "c1", scope: "SOCIEDADE", subjectId: "soc-1" },
      { id: "c2", scope: "SOCIEDADE", subjectId: "soc-2" },
      { id: "c3", scope: "FAMILIA", subjectId: "soc-1" },
    ]);
    peopleMocks.listPeopleByFamily.mockResolvedValue([{ id: "p1", fullName: "Ana" }]);
    repoMocks.listStakeholderRecords.mockResolvedValue([
      { id: "s1", externalName: "Investidor Externo", personId: null },
      { id: "s2", externalName: null, personId: "p1" },
      { id: "s3", externalName: null, personId: "p-sumido" },
      { id: "s4", externalName: null, personId: null },
    ]);
    const result = await caller().getDetails({ companyId: "soc-1" });
    expect(result.company).toEqual({ id: "soc-1", legalName: "Holding Alpha", taxNumber: "11122233344", isOffshore: false });
    expect(result.stakeholders.map(row => row.displayName)).toEqual(["Investidor Externo", "Ana", null, null]);
    expect(result.certidoes.map(row => row.id)).toEqual(["c1"]);
    expect(result.perShare).toBe(10);
    expect(detailsMocks.computePerShare).toHaveBeenCalledWith({ capitalSocial: 1000 });
  });
});
