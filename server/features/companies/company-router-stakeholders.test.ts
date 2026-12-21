/**
 * @description Participações societárias no companyRouter.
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

import { badRequest } from "../_shared/errors";
import { companyRouter } from "./company-router";

const company = { id: "soc-1", familyId: "fam-1", legalName: "Holding Alpha", taxNumber: "11122233344", isOffshore: false };
const caller = (role = "SOCIO") => companyRouter.createCaller({ req: { ip: "1.1.1.1" } as never, res: {} as never, user: { id: 1, role } } as never);

describe("company-router participações", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    repoMocks.getCompanyRecord.mockResolvedValue(company);
    repoMocks.createStakeholderRecord.mockResolvedValue("st-9");
    repoMocks.updateStakeholderRecord.mockResolvedValue(undefined);
    repoMocks.removeStakeholderRecord.mockResolvedValue(undefined);
    auditMocks.recordAudit.mockResolvedValue(undefined);
    guardMocks.assertPersonInFamily.mockResolvedValue(undefined);
  });

  it("adiciona participação de membro e de não-membro com metadados distintos", async () => {
    await expect(caller().addStakeholder({ companyId: "soc-1", personId: "p1", percentage: 40 })).resolves.toEqual({ stakeholderId: "st-9" });
    expect(auditMocks.recordAudit).toHaveBeenLastCalledWith(expect.objectContaining({
      action: "PARTICIPACAO_SOCIETARIA_REGISTRADA", metadata: { stakeholderId: "st-9", percentage: 40, personId: "p1", externalName: "" },
    }));
    await expect(caller().addStakeholder({ companyId: "soc-1", externalName: "Fundo Externo", percentage: 60 })).resolves.toEqual({ stakeholderId: "st-9" });
    expect(auditMocks.recordAudit).toHaveBeenLastCalledWith(expect.objectContaining({
      metadata: { stakeholderId: "st-9", percentage: 60, personId: "", externalName: "Fundo Externo" },
    }));
  });

  it("valida que o membro informado pertence à família da sociedade", async () => {
    await caller().addStakeholder({ companyId: "soc-1", personId: "p1", percentage: 40 });
    expect(guardMocks.assertPersonInFamily).toHaveBeenCalledWith("p1", "fam-1");
    guardMocks.assertPersonInFamily.mockClear();
    await caller().addStakeholder({ companyId: "soc-1", externalName: "Fundo Externo", percentage: 10 });
    expect(guardMocks.assertPersonInFamily).not.toHaveBeenCalled();
  });

  it("não cria ou atualiza participação de pessoa de outra família", async () => {
    guardMocks.assertPersonInFamily.mockRejectedValue(badRequest("A pessoa informada não pertence a esta família."));
    await expect(caller().addStakeholder({ companyId: "soc-1", personId: "p-outra", percentage: 40 })).rejects.toMatchObject({ code: "BAD_REQUEST" });
    expect(repoMocks.createStakeholderRecord).not.toHaveBeenCalled();
    await expect(caller().updateStakeholder({ companyId: "soc-1", stakeholderId: "st-1", personId: "p-outra" })).rejects.toThrow("não pertence a esta família");
    expect(repoMocks.updateStakeholderRecord).not.toHaveBeenCalled();
  });

  it("atualiza e remove participações com auditoria", async () => {
    await expect(caller().updateStakeholder({ companyId: "soc-1", stakeholderId: "st-1", percentage: 25 })).resolves.toEqual({ success: true });
    expect(repoMocks.updateStakeholderRecord).toHaveBeenCalledWith({ companyId: "soc-1", stakeholderId: "st-1", percentage: 25 });
    await expect(caller().removeStakeholder({ companyId: "soc-1", stakeholderId: "st-1" })).resolves.toEqual({ success: true });
    expect(repoMocks.removeStakeholderRecord).toHaveBeenCalledWith({ companyId: "soc-1", stakeholderId: "st-1" });
    expect(auditMocks.recordAudit).toHaveBeenLastCalledWith(expect.objectContaining({ action: "PARTICIPACAO_SOCIETARIA_REMOVIDA" }));
  });
});
