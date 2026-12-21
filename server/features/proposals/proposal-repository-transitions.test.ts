import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);

import {
  acceptProposalRecord,
  declineProposalRecord,
  reopenProposalRecord,
  reviewCounterProposalRecord,
  submitCounterProposalRecord,
  updateProposalRecord,
} from "./proposal-repository";

function createUpdateDb(returningRows: { id: string }[] = [{ id: "prop-1" }]) {
  const returning = vi.fn(async () => returningRows);
  const where = vi.fn(() => ({ returning }));
  const set = vi.fn(() => ({ where }));
  const update = vi.fn(() => ({ set }));
  return { db: { update }, set, where };
}

describe("proposal-repository transições", () => {
  beforeEach(() => vi.clearAllMocks());

  it("aceita proposta ENVIADA e recusa com observações opcionais", async () => {
    const mockDb = createUpdateDb();
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    await acceptProposalRecord("prop-1", "aceito!");
    expect(mockDb.set).toHaveBeenCalledWith(expect.objectContaining({ status: "ACEITA", clientNotes: "aceito!" }));

    await declineProposalRecord("prop-1");
    expect(mockDb.set).toHaveBeenCalledWith(expect.objectContaining({ status: "RECUSADA", clientNotes: null }));
  });

  it("registra contraproposta com valor formatado", async () => {
    const mockDb = createUpdateDb();
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    await submitCounterProposalRecord({
      proposalId: "prop-1",
      counterProposalValue: 900000.5,
      counterProposalNotes: "Valor ajustado",
    });
    expect(mockDb.set).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "CONTRAPROPOSTA_RECEBIDA",
        counterProposalValue: "900000.50",
        counterProposalNotes: "Valor ajustado",
      })
    );
  });

  it("revisão do sócio marca acceptedAt ao aceitar e zera ao recusar", async () => {
    const mockDb = createUpdateDb();
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    await reviewCounterProposalRecord({ proposalId: "prop-1", decision: "ACEITAR", socioUserId: 7, notes: "ok" });
    expect(mockDb.set).toHaveBeenCalledWith(expect.objectContaining({ status: "ACEITA", approvedBySocioId: "7" }));

    await reviewCounterProposalRecord({ proposalId: "prop-1", decision: "RECUSAR", socioUserId: 7 });
    expect(mockDb.set).toHaveBeenCalledWith(
      expect.objectContaining({ status: "RECUSADA", approvedBySocioId: "7", acceptedAt: null, clientNotes: null })
    );
  });

  it("reabre proposta e atualiza campos sem alterar status", async () => {
    const mockDb = createUpdateDb();
    databaseMocks.requireDatabase.mockResolvedValue(mockDb.db);
    await reopenProposalRecord("prop-1");
    expect(mockDb.set).toHaveBeenCalledWith(
      expect.objectContaining({ status: "ENVIADA", acceptedAt: null, approvedBySocioId: null })
    );

    await updateProposalRecord({ proposalId: "prop-1", scopeDescription: "Novo escopo completo", proposedValue: 5000 });
    expect(mockDb.set.mock.calls[1][0]).not.toHaveProperty("status");
  });

  it("lança CONFLICT quando nenhuma linha atende ao status permitido", async () => {
    databaseMocks.requireDatabase.mockResolvedValue(createUpdateDb([]).db);
    await expect(acceptProposalRecord("prop-1")).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(declineProposalRecord("prop-1")).rejects.toMatchObject({ code: "CONFLICT" });
    await expect(reopenProposalRecord("prop-1")).rejects.toMatchObject({ code: "CONFLICT" });
  });
});
