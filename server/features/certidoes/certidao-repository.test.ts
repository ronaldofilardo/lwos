/**
 * @description Cobre geração idempotente e backfill de certidões.
 * @see server/features/certidoes/certidao-repository.ts
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const databaseMocks = vi.hoisted(() => ({ requireDatabase: vi.fn() }));
const idsMocks = vi.hoisted(() => ({ createId: vi.fn() }));
vi.mock("../_shared/database", () => databaseMocks);
vi.mock("../_shared/ids", () => idsMocks);

import { certidaoTypeValues } from "../../../drizzle/schema";
import { ensureCertidoesForSubject, ensureFamilyCertidoes } from "./certidao-repository";
import { createCertidaoMockDb } from "./certidao-test-db";

describe("ensureCertidoesForSubject", () => {
  beforeEach(() => vi.clearAllMocks());

  it("gera apenas as certidões faltantes e vincula o documento criado", async () => {
    const { db, certidaoValues, documentValues, set } = createCertidaoMockDb({
      existingQueue: [certidaoTypeValues.slice(0, 4).map(String)],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    idsMocks.createId.mockReturnValue("cert-novo");

    await expect(ensureCertidoesForSubject({ familyId: "fam-1", scope: "PESSOA", subjectId: "p-1" })).resolves.toBe(4);
    expect(certidaoValues).toHaveBeenCalledTimes(4);
    expect(certidaoValues.mock.calls[0][0]).toEqual(expect.objectContaining({ familyId: "fam-1", scope: "PESSOA", subjectId: "p-1", status: "PENDENTE" }));
    expect(documentValues).toHaveBeenCalledTimes(4);
    expect(documentValues.mock.calls[0][0]).toEqual(expect.objectContaining({ entityType: "CERTIDAO", entityId: "cert-novo", familyId: "fam-1", status: "PENDENTE" }));
    expect(set).toHaveBeenCalledTimes(4);
    expect(set.mock.calls[0][0]).toEqual({ documentId: "cert-novo" });
  });

  it("retorna zero e não transaciona quando o sujeito já tem todas", async () => {
    const { db, transaction } = createCertidaoMockDb({ existingQueue: [[...certidaoTypeValues]] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(ensureCertidoesForSubject({ familyId: "fam-1", scope: "SOCIEDADE", subjectId: "s-1" })).resolves.toBe(0);
    expect(transaction).not.toHaveBeenCalled();
  });

  it("ignora registros que perderam a corrida pelo unique", async () => {
    const { db, documentValues, set } = createCertidaoMockDb({ existingQueue: [[]], conflict: true });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(ensureCertidoesForSubject({ familyId: "fam-1", scope: "PESSOA", subjectId: "p-2" })).resolves.toBe(certidaoTypeValues.length);
    expect(documentValues).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });
});

describe("ensureFamilyCertidoes", () => {
  beforeEach(() => vi.clearAllMocks());

  it("varre membros e holdings e soma o que foi criado", async () => {
    const { db, certidaoValues } = createCertidaoMockDb({
      existingQueue: [[...certidaoTypeValues], []],
      peopleRows: [{ id: "p-1", name: "Ana" }],
      companyRows: [{ id: "s-1", name: "Holding Alpha" }],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    idsMocks.createId.mockReturnValue("cert-novo");
    await expect(ensureFamilyCertidoes("fam-1")).resolves.toBe(certidaoTypeValues.length);
    expect(db.select).toHaveBeenCalledTimes(4);
    expect(certidaoValues).toHaveBeenCalledTimes(certidaoTypeValues.length);
  });

  it("retorna zero para família sem membros nem holdings", async () => {
    const { db, transaction } = createCertidaoMockDb({ peopleRows: [], companyRows: [] });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    await expect(ensureFamilyCertidoes("fam-vazia")).resolves.toBe(0);
    expect(transaction).not.toHaveBeenCalled();
  });

  it("não gera certidões nacionais para offshore", async () => {
    const { db, certidaoValues } = createCertidaoMockDb({
      peopleRows: [],
      companyRows: [{ id: "off-1", name: "Offshore Beta", isOffshore: true }, { id: "ltda-1", name: "Alpha LTDA", isOffshore: false }],
      existingQueue: [[], []],
    });
    databaseMocks.requireDatabase.mockResolvedValue(db);
    idsMocks.createId.mockReturnValue("cert-novo");
    await expect(ensureFamilyCertidoes("fam-1")).resolves.toBe(certidaoTypeValues.length);
    expect(certidaoValues).toHaveBeenCalledTimes(certidaoTypeValues.length);
  });
});
