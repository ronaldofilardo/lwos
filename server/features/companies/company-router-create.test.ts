/**
 * @description Criação e exclusão de sociedades no companyRouter.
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

describe("company-router criação e exclusão", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    repoMocks.getCompanyRecord.mockResolvedValue(company);
    repoMocks.createCompanyRecord.mockResolvedValue("soc-9");
    repoMocks.createStakeholderRecord.mockResolvedValue("st-9");
    repoMocks.removeCompanyRecord.mockResolvedValue({ archivedDocuments: 0 });
    certidaoMocks.ensureCertidoesForSubject.mockResolvedValue(undefined);
    docRequirementMocks.reconcileEntityDocuments.mockResolvedValue({ created: 2, removed: 0 });
    docRequirementMocks.computeCompanyCategories.mockReturnValue(["CONTRATO_SOCIAL"]);
    detailsMocks.upsertCompanyDetailsRecord.mockResolvedValue(undefined);
    auditMocks.recordAudit.mockResolvedValue(undefined);
    brasilApiMocks.fetchCompanyByCnpj.mockResolvedValue(null);
    peopleMocks.listPeopleByFamily.mockResolvedValue([]);
  });

  it("cria a sociedade, gera certidões/requisitos e audita", async () => {
    const result = await caller().create({ familyId: "fam-1", legalName: "Holding Beta", taxNumber: "11222333000181", isOffshore: false });
    expect(result).toEqual({ companyId: "soc-9", fromApi: false });
    expect(certidaoMocks.ensureCertidoesForSubject).toHaveBeenCalledWith({ familyId: "fam-1", scope: "SOCIEDADE", subjectId: "soc-9" });
    expect(docRequirementMocks.reconcileEntityDocuments).toHaveBeenCalledWith({ familyId: "fam-1", entityType: "SOCIEDADE", entityId: "soc-9", categories: ["CONTRATO_SOCIAL"] });
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({
      action: "SOCIEDADE_CRIADA", actorUserId: 1, metadata: { isOffshore: false, requirements: 2, fromApi: false },
    }));
  });

  it("cria preenchendo dados oficiais quando a BrasilAPI responde", async () => {
    brasilApiMocks.fetchCompanyByCnpj.mockResolvedValue({
      cnpj: "11222333000181", razao_social: "OFICIAL HOLDING LTDA", uf: "SP",
      codigo_natureza_juridica: 2062, natureza_juridica: "Sociedade Empresária Limitada",
      capital_social: 100000, qsa: [{ nome_socio: "Carlos Sócio", qualificacao_socio: "Sócio-Administrador" }],
    });
    const result = await caller().create({ familyId: "fam-1", legalName: "Nome Digitado", taxNumber: "11222333000181", isOffshore: false });
    expect(result).toEqual({ companyId: "soc-9", fromApi: true });
    expect(repoMocks.createCompanyRecord).toHaveBeenCalledWith(expect.objectContaining({ legalName: "OFICIAL HOLDING LTDA" }));
    expect(detailsMocks.upsertCompanyDetailsRecord).toHaveBeenCalledWith(expect.objectContaining({
      companyId: "soc-9", fields: expect.objectContaining({ uf: "SP", societaryType: "LTDA", capitalSocial: 100000, administrator1: "Carlos Sócio" }),
    }));
    expect(repoMocks.createStakeholderRecord).toHaveBeenCalledWith(expect.objectContaining({ companyId: "soc-9", externalName: "Carlos Sócio", percentage: 0 }));
  });

  it("bloqueia criação/exclusão para cliente e valida CNPJ × offshore", async () => {
    await expect(caller("CLIENTE").create({ familyId: "fam-1", legalName: "Holding Beta", taxNumber: "11222333000181", isOffshore: false })).rejects.toThrow("Permiss");
    await expect(caller().create({ familyId: "fam-1", legalName: "Hold X", isOffshore: false })).rejects.toThrow("Informe o CNPJ");
    await expect(caller().create({ familyId: "fam-1", legalName: "Hold Off", taxNumber: "11222333000181", isOffshore: true })).rejects.toThrow("offshore não possui CNPJ");
    expect(repoMocks.createCompanyRecord).not.toHaveBeenCalled();
    await expect(caller().create({ familyId: "fam-1", legalName: "Hold Off", isOffshore: true })).resolves.toEqual({ companyId: "soc-9", fromApi: false });
    await expect(caller("CLIENTE").remove({ familyId: "fam-1", companyId: "soc-1" })).rejects.toThrow("Permissão insuficiente.");
  });

  it("exclui a sociedade e audita", async () => {
    repoMocks.removeCompanyRecord.mockResolvedValue({ archivedDocuments: 1 });
    await expect(caller().remove({ familyId: "fam-1", companyId: "soc-1" })).resolves.toEqual({ archivedDocuments: 1 });
    expect(repoMocks.removeCompanyRecord).toHaveBeenCalledWith("fam-1", "soc-1");
    expect(auditMocks.recordAudit).toHaveBeenCalledWith(expect.objectContaining({ action: "SOCIEDADE_EXCLUIDA", entityType: "SOCIEDADE", entityId: "soc-1" }));
  });
});
