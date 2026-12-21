import { sql } from "drizzle-orm";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import type { Pool } from "pg";
import { conflict } from "../features/_shared/errors";

export const AdvisoryLockKey = {
  FIRST_ACCESS: 1000,
  DOCUMENT_UPLOAD: 2000,
  LWR_CREATE: 3000,
  STAKEHOLDER_PERCENT: 4000,
  PROPERTY_OWNER_PERCENT: 5000,
  COMPANY_DETAILS_UPSERT: 6000,
} as const;

export type AdvisoryLockKeyType = keyof typeof AdvisoryLockKey;

type TransactionalDB = NodePgDatabase<Record<string, unknown>> & { $client?: Pool };

function hashString(input: string): number {
  let hash = 0;
  for (let index = 0; index < input.length; index++) {
    hash = (hash << 5) - hash + input.charCodeAt(index);
    hash |= 0;
  }
  return Math.abs(hash);
}

/**
 * Executa `operation` dentro de transação com advisory lock exclusivo não bloqueante.
 * Lança `CONFLICT` se outro processo já detiver o lock.
 * Em mocks unitários sem `transaction` ou `tx.execute`, executa sem lock.
 */
export async function withAdvisoryLock<TResult>(
  dbOrPromise: Promise<TransactionalDB> | TransactionalDB,
  lockName: AdvisoryLockKeyType,
  discriminator: number | string,
  operation: (tx: TransactionalDB) => Promise<TResult>
): Promise<TResult> {
  const db = dbOrPromise instanceof Promise ? await dbOrPromise : dbOrPromise;
  const key = AdvisoryLockKey[lockName];
  const disc = typeof discriminator === "string" ? hashString(discriminator) : discriminator;

  if (typeof db.transaction !== "function") {
    return operation(db);
  }

  return db.transaction(async tx => {
    if (typeof tx.execute !== "function") {
      return operation(tx as TransactionalDB);
    }
    const lockResult = await tx.execute(sql`
      SELECT pg_try_advisory_xact_lock(${key}, ${disc}) as acquired
    `);
    const lockRows = Array.isArray(lockResult)
      ? (lockResult as { acquired: boolean }[])
      : ((lockResult as unknown as { rows?: { acquired: boolean }[] })?.rows ?? []);
    if (!lockRows[0]?.acquired) {
      throw conflict("Operação concorrente em andamento. Tente novamente.");
    }
    return operation(tx as TransactionalDB);
  });
}
