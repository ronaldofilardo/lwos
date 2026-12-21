import { createHash } from "node:crypto";
import { and, eq, gt, isNull } from "drizzle-orm";
import { familyAccess, firstAccessLinks, type User } from "../../../drizzle/schema";
import type { requireDatabase } from "../_shared/database";
import { conflict, notFound } from "../_shared/errors";

type DbReader = Pick<Awaited<ReturnType<typeof requireDatabase>>, "select">;

export function hashFirstAccessToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function findActiveFirstAccessLink(db: DbReader, token: string) {
  const [link] = await db
    .select()
    .from(firstAccessLinks)
    .where(
      and(
        eq(firstAccessLinks.tokenHash, hashFirstAccessToken(token)),
        isNull(firstAccessLinks.consumedAt),
        gt(firstAccessLinks.expiresAt, new Date())
      )
    )
    .limit(1);
  if (!link) throw notFound("Link inválido, expirado ou já utilizado.");
  return link;
}

export async function assertExistingClientUsable(
  db: DbReader,
  existing: User,
  familyId: string
): Promise<number> {
  if (existing.role !== "CLIENTE") {
    throw conflict(
      "Já existe uma conta de equipe com este e-mail. Use a redefinição de senha para acessá-la."
    );
  }
  const [linked] = await db
    .select({ id: familyAccess.id })
    .from(familyAccess)
    .where(
      and(
        eq(familyAccess.userId, existing.id),
        eq(familyAccess.familyId, familyId)
      )
    )
    .limit(1);
  if (!linked) {
    throw conflict(
      "Já existe uma conta com este e-mail sem vínculo com esta família. Contate o sócio responsável."
    );
  }
  return existing.id;
}
