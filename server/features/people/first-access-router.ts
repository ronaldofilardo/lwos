import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { familyAccess, firstAccessLinks, users } from "../../../drizzle/schema";
import { checkRateLimit } from "../../_core/rateLimit";
import { publicProcedure, router } from "../../_core/trpc";
import { withAdvisoryLock } from "../../_shared/advisory-lock";
import { getUserByEmail } from "../../db";
import { requireDatabase } from "../_shared/database";
import { badRequest, conflict, notFound } from "../_shared/errors";
import { createId } from "../_shared/ids";
import { recordAuditSafe } from "../audit/audit-repository";
import {
  assertExistingClientUsable,
  findActiveFirstAccessLink,
  hashFirstAccessToken,
} from "./first-access-service";
import { getPersonRecord } from "./person-repository";

const BCRYPT_ROUNDS = 12;

export const firstAccessRouter = router({
  verifyToken: publicProcedure
    .input(z.object({ token: z.string().min(16) }))
    .query(async ({ input }) => {
      checkRateLimit(`verify:${input.token}`);
      const db = await requireDatabase();
      const link = await findActiveFirstAccessLink(db, input.token);
      const person = await getPersonRecord(link.personId);
      if (!person) throw notFound("Pessoa não encontrada.");
      return {
        personId: person.id,
        fullName: person.fullName,
        email: person.email ?? null,
      };
    }),
  setPassword: publicProcedure
    .input(z.object({ token: z.string().min(16), password: z.string().min(6) }))
    .mutation(async ({ input }) => {
      checkRateLimit(`setpwd:${input.token}`);
      return withAdvisoryLock(requireDatabase(), "FIRST_ACCESS", input.token, async tx => {
        const link = await findActiveFirstAccessLink(tx, input.token);
        const person = await getPersonRecord(link.personId);
        if (!person) throw notFound("Pessoa não encontrada.");
        if (!person.email) throw badRequest("Pessoa sem e-mail cadastrado. Contate o sócio.");

        const normalizedEmail = person.email.trim().toLowerCase();
        const existing = await getUserByEmail(normalizedEmail);
        let userId: number;
        if (existing) {
          userId = await assertExistingClientUsable(tx, existing, person.familyId);
          const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
          await tx.update(users).set({ passwordHash }).where(eq(users.id, userId));
        } else {
          const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
          // onConflictDoNothing evita abortar a transação PostgreSQL (erro 25P02) em corrida.
          const inserted = await tx
            .insert(users)
            .values({
              name: person.fullName ?? null,
              email: normalizedEmail,
              passwordHash,
              role: "CLIENTE",
              lastSignedIn: new Date(),
            })
            .onConflictDoNothing()
            .returning({ id: users.id });
          if (inserted[0]) {
            userId = inserted[0].id;
          } else {
            const [raced] = await tx
              .select()
              .from(users)
              .where(eq(users.email, normalizedEmail))
              .limit(1);
            if (!raced) throw conflict("Não foi possível concluir o primeiro acesso. Tente novamente.");
            if (raced.role !== "CLIENTE") {
              throw conflict(
                "Já existe uma conta de equipe com este e-mail. Use a redefinição de senha para acessá-la."
              );
            }
            userId = raced.id;
          }
        }

        await tx
          .insert(familyAccess)
          .values({ id: createId(), familyId: person.familyId, userId, accessRole: "CLIENTE" })
          .onConflictDoNothing();
        await tx
          .update(firstAccessLinks)
          .set({ consumedAt: new Date() })
          .where(eq(firstAccessLinks.id, link.id));
        await recordAuditSafe({
          action: "PRIMEIRO_ACESSO_SENHA_DEFINIDA",
          entityType: "USUARIO",
          entityId: String(userId),
          actorUserId: userId,
          familyId: person.familyId,
          metadata: { personId: person.id, tokenHash: hashFirstAccessToken(input.token) },
        });
        return { success: true };
      });
    }),
});
