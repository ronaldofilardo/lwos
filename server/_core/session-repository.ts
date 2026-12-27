import crypto from "node:crypto";
import { and, eq, gt, isNull, ne } from "drizzle-orm";
import { sessions, users, type User } from "../../drizzle/schema";

export type PublicUser = Omit<User, "passwordHash">;
import { getDb } from "../db";
import { logError } from "../lib/logger";

export async function createActiveSession(
  userId: number,
  jti: string,
  expiresAt: Date
): Promise<void> {
  const db = await getDb();
  if (!db) {
    logError("session.create_db_unavailable");
    throw new Error("Banco de dados indisponível.");
  }
  try {
    await db.insert(sessions).values({
      id: crypto.randomUUID(),
      userId,
      jti,
      expiresAt,
    });
  } catch (error) {
    logError("session.create_failed", { reason: String(error) });
    throw new Error("Não foi possível registrar a sessão.");
  }
}

/**
 * Busca sessão ativa e usuário (sem passwordHash) em 1 único JOIN.
 * Fail-closed: erro de banco ou ausência de registro sempre retorna null.
 */
export async function getActiveSessionWithUser(
  jti: string,
  userId: number
): Promise<{ user: PublicUser; jti: string } | null> {
  const db = await getDb();
  if (!db) {
    logError("session.verify_db_unavailable");
    return null;
  }
  try {
    const [row] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
        lastSignedIn: users.lastSignedIn,
      })
      .from(sessions)
      .innerJoin(users, eq(sessions.userId, users.id))
      .where(
        and(
          eq(sessions.jti, jti),
          eq(sessions.userId, userId),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, new Date())
        )
      )
      .limit(1);
    return row ? { user: row, jti } : null;
  } catch (error) {
    logError("session.verify_failed", { reason: String(error) });
    return null;
  }
}

export async function revokeSessionByJti(
  jti: string,
  reason = "LOGOUT"
): Promise<void> {
  const db = await getDb();
  if (!db) {
    logError("session.revoke_db_unavailable");
    throw new Error("Banco de dados indisponível.");
  }
  try {
    await db
      .update(sessions)
      .set({ revokedAt: new Date(), reason })
      .where(and(eq(sessions.jti, jti), isNull(sessions.revokedAt)));
  } catch (error) {
    logError("session.revoke_failed", { reason: String(error) });
    throw new Error("Não foi possível encerrar a sessão.");
  }
}

export async function revokeOtherUserSessions(
  userId: number,
  keepJti: string
): Promise<void> {
  const db = await getDb();
  if (!db) {
    logError("session.revoke_others_db_unavailable");
    throw new Error("Banco de dados indisponível.");
  }
  try {
    await db
      .update(sessions)
      .set({ revokedAt: new Date(), reason: "NEW_LOGIN" })
      .where(
        and(
          eq(sessions.userId, userId),
          ne(sessions.jti, keepJti),
          isNull(sessions.revokedAt)
        )
      );
  } catch (error) {
    logError("session.revoke_others_failed", { reason: String(error) });
    throw new Error("Não foi possível revogar sessões anteriores.");
  }
}
