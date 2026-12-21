import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const accessMocks = vi.hoisted(() => ({ assertFamilyAccess: vi.fn() }));
const auditMocks = vi.hoisted(() => ({ recordAudit: vi.fn() }));

vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../access/family-access", () => accessMocks);
vi.mock("../audit/audit-repository", () => auditMocks);

import { portalRouter } from "./portal-router";

function createPortalDb(rows: unknown[] = []) {
  const limit = vi.fn().mockResolvedValue(rows);
  const orderBy = vi.fn().mockResolvedValue(rows);
  const where = vi.fn().mockReturnValue({ limit, orderBy });
  const select = vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where }) });
  const insert = vi.fn().mockReturnValue({ values: vi.fn().mockResolvedValue(undefined) });
  const update = vi.fn().mockReturnValue({ set: vi.fn().mockReturnValue({ where: vi.fn().mockResolvedValue(undefined) }) });
  return { select, insert, update };
}

const socioCaller = () =>
  portalRouter.createCaller({
    req: {} as never,
    res: {} as never,
    user: { id: 1, role: "SOCIO" } as never,
    sessionJti: "jti-1",
  });

describe("portalRouter R-39 assertFamilyAccess", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    accessMocks.assertFamilyAccess.mockResolvedValue({ id: 1 });
    auditMocks.recordAudit.mockResolvedValue(undefined);
  });

  it("valida acesso à família em createLink, listLinks e revokeLink", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createPortalDb([{ id: "lnk-1", familyId: "fam-9" }]));

    await socioCaller().createLink({ familyId: "fam-1", origin: "https://app.lucathi.com.br" });
    await socioCaller().listLinks({ familyId: "fam-2" });
    await socioCaller().revokeLink({ linkId: "lnk-1" });

    expect(accessMocks.assertFamilyAccess).toHaveBeenNthCalledWith(1, expect.anything(), "fam-1");
    expect(accessMocks.assertFamilyAccess).toHaveBeenNthCalledWith(2, expect.anything(), "fam-2");
    expect(accessMocks.assertFamilyAccess).toHaveBeenNthCalledWith(3, expect.anything(), "fam-9");
  });
});
