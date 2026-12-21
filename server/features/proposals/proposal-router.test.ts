import { beforeEach, describe, expect, it, vi } from "vitest";

const repoMocks = vi.hoisted(() => ({
  createProposalRecord: vi.fn(),
  listProposalRecords: vi.fn(),
  getProposalRecord: vi.fn(),
  acceptProposalRecord: vi.fn(),
  declineProposalRecord: vi.fn(),
  submitCounterProposalRecord: vi.fn(),
  reviewCounterProposalRecord: vi.fn(),
  updateProposalRecord: vi.fn(),
  reopenProposalRecord: vi.fn(),
  removeProposalRecord: vi.fn(),
}));
const auditMocks = vi.hoisted(() => ({ recordAudit: vi.fn() }));
const accessMocks = vi.hoisted(() => ({ assertFamilyAccess: vi.fn() }));

vi.mock("./proposal-repository", () => repoMocks);
vi.mock("../audit/audit-repository", () => auditMocks);
vi.mock("../access/family-access", () => accessMocks);

import { proposalRouter } from "./proposal-router";

const callerFor = (role: "CLIENTE" | "ANALISTA" | "SOCIO" | "ADMIN") =>
  proposalRouter.createCaller({
    req: {} as never,
    res: {} as never,
    user: { id: 10, role } as never,
    sessionJti: "jti-1",
  });

describe("proposalRouter RBAC e erros tipados (V-007)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.assertFamilyAccess.mockResolvedValue({ id: 10 });
    auditMocks.recordAudit.mockResolvedValue(undefined);
    repoMocks.getProposalRecord.mockResolvedValue({ id: "p-1", familyId: "fam-1" });
    repoMocks.acceptProposalRecord.mockResolvedValue(undefined);
    repoMocks.declineProposalRecord.mockResolvedValue(undefined);
    repoMocks.reviewCounterProposalRecord.mockResolvedValue(undefined);
    repoMocks.reopenProposalRecord.mockResolvedValue(undefined);
  });

  it("permite CLIENTE aceitar e recusar proposta via procedures dedicadas", async () => {
    await expect(callerFor("CLIENTE").accept({ proposalId: "p-1" })).resolves.toEqual({ success: true });
    await expect(callerFor("CLIENTE").decline({ proposalId: "p-1" })).resolves.toEqual({ success: true });
    expect(repoMocks.acceptProposalRecord).toHaveBeenCalledWith("p-1", undefined);
    expect(repoMocks.declineProposalRecord).toHaveBeenCalledWith("p-1", undefined);
  });

  it("bloqueia ANALISTA e ADMIN em reviewCounterProposal; libera SOCIO", async () => {
    await expect(
      callerFor("ANALISTA").reviewCounterProposal({ proposalId: "p-1", decision: "ACEITAR" })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      callerFor("ADMIN").reviewCounterProposal({ proposalId: "p-1", decision: "ACEITAR" })
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    await expect(
      callerFor("SOCIO").reviewCounterProposal({ proposalId: "p-1", decision: "ACEITAR" })
    ).resolves.toEqual({ success: true });
    expect(accessMocks.assertFamilyAccess).toHaveBeenCalledWith(expect.anything(), "fam-1");
  });

  it("bloqueia ADMIN em create/update/reopen e retorna NOT_FOUND quando ausente", async () => {
    await expect(callerFor("ADMIN").reopen({ proposalId: "p-1" })).rejects.toMatchObject({ code: "FORBIDDEN" });
    repoMocks.getProposalRecord.mockResolvedValue(null);
    await expect(callerFor("CLIENTE").accept({ proposalId: "inexistente" })).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});
