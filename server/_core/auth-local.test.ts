import { beforeEach, describe, expect, it, vi } from "vitest";

const dbMocks = vi.hoisted(() => ({
  createUser: vi.fn(),
  getUserByEmail: vi.fn(),
  getUserById: vi.fn(),
  touchLastSignedIn: vi.fn(),
  updateUserPassword: vi.fn(),
}));
const sessionRepoMocks = vi.hoisted(() => ({
  createActiveSession: vi.fn(),
  isActiveSession: vi.fn(),
  revokeOtherUserSessions: vi.fn(),
  revokeSessionByJti: vi.fn(),
}));
const bcryptMocks = vi.hoisted(() => ({ hash: vi.fn(), compare: vi.fn() }));

vi.mock("../db", () => dbMocks);
vi.mock("./session-repository", () => sessionRepoMocks);
vi.mock("bcryptjs", () => ({ default: bcryptMocks }));
vi.mock("./env", () => ({ ENV: { cookieSecret: "teste-seguro" } }));

import { loginWithPassword, registerUser } from "./auth";

const sampleUser = {
  id: 7,
  name: "Ana",
  email: "ana@lucathi.com.br",
  passwordHash: "hash-existente",
  role: "CLIENTE",
  createdAt: new Date(),
  updatedAt: new Date(),
  lastSignedIn: new Date(),
};

describe("auth local", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("normaliza e-mail, cria hash e registra novo cliente", async () => {
    dbMocks.getUserByEmail.mockResolvedValue(undefined);
    bcryptMocks.hash.mockResolvedValue("hash-novo");
    dbMocks.createUser.mockResolvedValue(sampleUser);

    await expect(
      registerUser({ name: " Ana ", email: " ANA@LUCATHI.COM.BR ", password: "senha-segura" })
    ).resolves.toBe(sampleUser);
    expect(dbMocks.getUserByEmail).toHaveBeenCalledWith("ana@lucathi.com.br");
    expect(bcryptMocks.hash).toHaveBeenCalledWith("senha-segura", 12);
    expect(dbMocks.createUser).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Ana",
        email: "ana@lucathi.com.br",
        role: "CLIENTE",
        passwordHash: "hash-novo",
      })
    );
  });

  it("recusa e-mail inválido, senha curta e e-mail já utilizado", async () => {
    await expect(
      registerUser({ name: "Ana", email: "invalido", password: "senha-segura" })
    ).rejects.toThrow("E-mail inválido.");
    await expect(
      registerUser({ name: "Ana", email: "ana@lucathi.com.br", password: "123" })
    ).rejects.toThrow("pelo menos 10 caracteres");
    dbMocks.getUserByEmail.mockResolvedValue(sampleUser);
    await expect(
      registerUser({ name: "Ana", email: "ana@lucathi.com.br", password: "senha-segura" })
    ).rejects.toThrow("Já existe um usuário");
    expect(dbMocks.createUser).not.toHaveBeenCalled();
  });

  it("autentica somente credencial válida e atualiza o último acesso", async () => {
    dbMocks.getUserByEmail.mockResolvedValue(sampleUser);
    bcryptMocks.compare.mockResolvedValue(true);

    await expect(loginWithPassword(" ANA@LUCATHI.COM.BR ", "senha-segura")).resolves.toBe(sampleUser);
    expect(dbMocks.getUserByEmail).toHaveBeenCalledWith("ana@lucathi.com.br");
    expect(dbMocks.touchLastSignedIn).toHaveBeenCalledWith(7);
  });

  it("não atualiza acesso quando usuário não existe ou senha é inválida", async () => {
    dbMocks.getUserByEmail.mockResolvedValueOnce(undefined).mockResolvedValueOnce(sampleUser);
    bcryptMocks.compare.mockResolvedValue(false);

    await expect(loginWithPassword("ana@lucathi.com.br", "senha-segura")).rejects.toThrow("E-mail ou senha inválidos.");
    await expect(loginWithPassword("ana@lucathi.com.br", "senha-invalida")).rejects.toThrow("E-mail ou senha inválidos.");
    expect(dbMocks.touchLastSignedIn).not.toHaveBeenCalled();
  });

  it("não provisiona nem sobrescreve contas privilegiadas", async () => {
    dbMocks.getUserByEmail.mockResolvedValueOnce(undefined).mockResolvedValueOnce({
      id: 10,
      name: "Sócio",
      email: "socio@adv.com",
      role: "SOCIO",
      passwordHash: "hash-real",
    });
    bcryptMocks.compare.mockResolvedValue(false);

    await expect(loginWithPassword("socio@adv.com", "123456")).rejects.toThrow("E-mail ou senha inválidos.");
    await expect(loginWithPassword("socio@adv.com", "123456")).rejects.toThrow("E-mail ou senha inválidos.");
    expect(dbMocks.createUser).not.toHaveBeenCalled();
    expect(dbMocks.updateUserPassword).not.toHaveBeenCalled();
    expect(dbMocks.touchLastSignedIn).not.toHaveBeenCalled();
  });
});
