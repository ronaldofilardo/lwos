/**
 * @description Helpers de banco fake e caller para testes do familyRouter.
 */
import { vi } from "vitest";
import { familyRouter } from "./family-router";

export const testFamily = { id: "fam-1", name: "Família Silva" };
export const testTitular = { id: "p-1", fullName: "Ana Silva", taxId: "11122233344" };

export function familyCaller(role = "SOCIO") {
  return familyRouter.createCaller({
    req: { ip: "1.1.1.1" } as never,
    res: {} as never,
    user: { id: 7, role },
  } as never);
}

export function createFamilyFakeDb(options?: { accessRows?: unknown[]; existingAccess?: unknown[] }) {
  const accessRows = options?.accessRows ?? [];
  const existingAccess = options?.existingAccess ?? [];
  const onConflictDoNothing = vi.fn().mockResolvedValue(undefined);
  const values = vi.fn().mockReturnValue({ onConflictDoNothing });
  const insert = vi.fn().mockReturnValue({ values });
  const limit = vi.fn().mockResolvedValue(existingAccess);
  const where = vi.fn().mockReturnValue({
    limit,
    then: (resolve: (value: unknown) => unknown) => resolve(accessRows),
  });
  const select = vi.fn().mockReturnValue({ from: vi.fn().mockReturnValue({ where }) });
  return { db: { select, insert }, values, onConflictDoNothing };
}
