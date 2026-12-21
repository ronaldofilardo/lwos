import { beforeEach, describe, expect, it, vi } from "vitest";
import { TRPCError } from "@trpc/server";
import { RateLimitError, resetRateLimits } from "../../_core/rateLimit";
import { publicProcedure, router } from "../../_core/trpc";

const leadRepoMocks = vi.hoisted(() => ({
  createLeadRecord: vi.fn(),
  listLeadRecords: vi.fn(),
  acceptLeadRecord: vi.fn(),
  rejectLeadRecord: vi.fn(),
}));
const auditMocks = vi.hoisted(() => ({
  recordAuditSafe: vi.fn(),
}));

vi.mock("./lead-repository", () => leadRepoMocks);
vi.mock("../audit/audit-repository", () => auditMocks);

import { leadRouter } from "./lead-router";

const validLeadInput = {
  fullName: "Maria Oliveira",
  taxId: "52998224725",
  email: "maria@exemplo.com",
  birthDate: "1990-05-15",
  fileName: "rg.pdf",
  mimeType: "application/pdf",
  base64Data: "aGVsbG8=",
};

function createLeadCaller(ipAddress = "10.0.0.1") {
  return leadRouter.createCaller({
    req: { ip: ipAddress } as never,
    res: {} as never,
    user: null,
    sessionJti: null,
  });
}

describe("leadRouter auditoria e rate limit tRPC", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    resetRateLimits();
    leadRepoMocks.createLeadRecord.mockResolvedValue({ id: "lead-abc-123" });
    auditMocks.recordAuditSafe.mockResolvedValue(undefined);
  });

  it("audita criação de lead usando result.id sem familyId inexistente", async () => {
    await expect(createLeadCaller().create(validLeadInput)).resolves.toEqual({
      id: "lead-abc-123",
    });

    expect(auditMocks.recordAuditSafe).toHaveBeenCalledWith({
      action: "LEAD_CRIADO",
      entityType: "LEAD",
      entityId: "lead-abc-123",
      metadata: { source: "public_form" },
    });
    const auditPayload = auditMocks.recordAuditSafe.mock.calls[0][0];
    expect(auditPayload).not.toHaveProperty("familyId");
  });

  it("converte RateLimitError em TRPCError TOO_MANY_REQUESTS no middleware base", async () => {
    const rateLimitedRouter = router({
      ping: publicProcedure.query(() => {
        throw new RateLimitError();
      }),
    });
    const caller = rateLimitedRouter.createCaller({
      req: {} as never,
      res: {} as never,
      user: null,
      sessionJti: null,
    });

    await expect(caller.ping()).rejects.toSatisfy(
      (err: unknown) =>
        err instanceof TRPCError &&
        err.code === "TOO_MANY_REQUESTS" &&
        err.message === "Muitas tentativas. Tente novamente mais tarde."
    );
  });
});
