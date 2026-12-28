import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { familyAccess, firstAccessLinks, users } from "../../../drizzle/schema";
import { BCRYPT_ROUNDS, passwordSchema } from "../../../shared/validation/password-policy";
import { checkRateLimit } from "../../_core/rateLimit";
import { publicProcedure, router } from "../../_core/trpc";
import { withAdvisoryLock } from "../../_shared/advisory-lock";
import { getUserByEmail } from "../../db";
import { requireDatabase } from "../_shared/database";
import { badRequest, conflict, notFound } from "../_shared/errors";
import { createId } from "../_shared/ids";
import { recordAuditSafe } from "../audit/audit-repository";
import { assertExistingClientUsable, findActiveFirstAccessLink, hashFirstAccessToken } from "./first-access-service";
import { getPersonRecord } from "./person-repository";

type DbTx = Parameters<Parameters<typeof withAdvisoryLock>[3]>[0];

async function resolveFirstAccessUserId(
  tx: DbTx,
  person: { familyId: string; fullName: string | null },
  email: string,
  password: string
): Promise<number> {
  const existing = await getUserByEmail(email);
  if (existing) {
    const userId = await assertExistingClientUsable(tx, existing, person.familyId);
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    await tx.update(users).set({ passwordHash }).where(eq(users.id, userId));
    return userId;
  }
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  const inserted = await tx
    .insert(users)
    .values({ name: person.fullName ?? null, email, passwordHash, role: "CLIENTE", lastSignedIn: new Date() })
    .onConflictDoNothing()
    .returning({ id: users.id });
  if (inserted[0]) return inserted[0].id;
  const [raced] = await tx.select({ id: users.id, role: users.role }).from(users).where(eq(users.email, email)).limit(1);
  if (!raced) throw conflict("Não foi possível concluir o primeiro acesso. Tente novamente.");
  if (raced.role !== "CLIENTE") {
    throw conflict("Já existe uma conta de equipe com este e-mail. Use a redefinição de senha para acessá-la.");
  }
  return raced.id;
}

export const firstAccessRouter = router({
  verifyToken: publicProcedure
    .input(z.object({ token: z.string().min(16) }))
    .query(async ({ ctx, input }) => {
      const ip = ctx.req.ip ?? "unknown";
      checkRateLimit(`verify:ip:${ip}`, 20);
      checkRateLimit(`verify:${input.token}`, 10);
      const db = await requireDatabase();
      const link = await findActiveFirstAccessLink(db, input.token);
      const person = await getPersonRecord(link.personId);
      if (!person) throw notFound("Pessoa não encontrada.");
      return { personId: person.id, fullName: person.fullName, email: person.email ?? null };
    }),
  setPassword: publicProcedure
    .input(z.object({ token: z.string().min(16), password: passwordSchema }))
    .mutation(async ({ ctx, input }) => {
      const ip = ctx.req.ip ?? "unknown";
      checkRateLimit(`setpwd:ip:${ip}`, 10);
      checkRateLimit(`setpwd:${input.token}`, 10);
      return withAdvisoryLock(requireDatabase(), "FIRST_ACCESS", input.token, async tx => {
        const link = await findActiveFirstAccessLink(tx, input.token);
        const person = await getPersonRecord(link.personId);
        if (!person) throw notFound("Pessoa não encontrada.");
        if (!person.email) throw badRequest("Pessoa sem e-mail cadastrado. Contate o sócio.");
        const userId = await resolveFirstAccessUserId(tx, person, person.email.trim().toLowerCase(), input.password);
        await tx.insert(familyAccess).values({ id: createId(), familyId: person.familyId, userId, accessRole: "CLIENTE" }).onConflictDoNothing();
        await tx.update(firstAccessLinks).set({ consumedAt: new Date() }).where(eq(firstAccessLinks.id, link.id));
        await recordAuditSafe({
          action: "PRIMEIRO_ACESSO_SENHA_DEFINIDA", entityType: "USUARIO", entityId: String(userId),
          actorUserId: userId, familyId: person.familyId, metadata: { personId: person.id, tokenHash: hashFirstAccessToken(input.token) },
        });
        return { success: true };
      });
    }),
});
