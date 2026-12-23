import { createHash, randomBytes } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { familyAccess, firstAccessLinks } from "../../../drizzle/schema";
import { Permission } from "../../../shared/domain/permissions";
import { protectedProcedure } from "../../_core/trpc";
import { requireDatabase } from "../_shared/database";
import { badRequest, conflict } from "../_shared/errors";
import { createId } from "../_shared/ids";
import { requirePermission } from "../access/authorization";
import { assertFamilyAccess } from "../access/family-access";
import { recordAuditSafe } from "../audit/audit-repository";
import { getPrimaryContact } from "../people/person-repository";

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

async function hasClientAccess(familyId: string): Promise<boolean> {
  const db = await requireDatabase();
  const [existing] = await db
    .select({ id: familyAccess.id })
    .from(familyAccess)
    .where(and(eq(familyAccess.familyId, familyId), eq(familyAccess.accessRole, "CLIENTE")))
    .limit(1);
  return Boolean(existing);
}

const FIRST_ACCESS_TTL_MS = 48 * 60 * 60 * 1000;
const PASSWORD_RESET_TTL_MS = 60 * 60 * 1000;

async function createAccessLink(familyId: string, personId: string, userId: number, action: string, ttlMs: number) {
  const db = await requireDatabase();
  const token = randomBytes(24).toString("base64url");
  await db.insert(firstAccessLinks).values({
    id: createId(),
    familyId,
    personId,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + ttlMs),
    createdBy: String(userId),
  });
  await recordAuditSafe({ action, entityType: "FAMILIA", entityId: familyId, actorUserId: userId, familyId });
  return token;
}

export const familyAccessProcedures = {
  grantClientAccess: protectedProcedure
    .input(z.object({ familyId: z.string(), userId: z.number().int() }))
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.FAMILY_GRANT_CLIENT_ACCESS);
      await assertFamilyAccess(ctx, input.familyId);
      const db = await requireDatabase();
      await db
        .insert(familyAccess)
        .values({ id: createId(), familyId: input.familyId, userId: input.userId, accessRole: "CLIENTE" })
        .onConflictDoNothing();
      await recordAuditSafe({
        action: "ACESSO_CLIENTE_CONCEDIDO",
        entityType: "FAMILIA",
        entityId: input.familyId,
        actorUserId: user.id,
        familyId: input.familyId,
      });
      return { success: true };
    }),
  generateFirstAccessLink: protectedProcedure
    .input(z.object({ familyId: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.FAMILY_GENERATE_FIRST_ACCESS_LINK);
      await assertFamilyAccess(ctx, input.familyId);
      if (await hasClientAccess(input.familyId)) {
        throw conflict("Esta família já possui acesso de cliente ativo. Não é necessário gerar um novo link.");
      }
      const contact = await getPrimaryContact(input.familyId);
      if (!contact) throw badRequest("Família sem titular. Defina um titular na seção Pessoas antes de gerar o link.");
      if (!contact.taxId) throw badRequest("Titular sem CPF cadastrado.");
      const token = await createAccessLink(input.familyId, contact.id, user.id, "LINK_PRIMEIRO_ACESSO_GERADO", FIRST_ACCESS_TTL_MS);
      return { token, fullName: contact.fullName };
    }),
  generatePasswordResetLink: protectedProcedure
    .input(z.object({ familyId: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.FAMILY_GENERATE_PASSWORD_RESET_LINK);
      await assertFamilyAccess(ctx, input.familyId);
      if (!(await hasClientAccess(input.familyId))) {
        throw badRequest("Esta família não possui acesso de cliente ativo. Gere um link de primeiro acesso.");
      }
      const contact = await getPrimaryContact(input.familyId);
      if (!contact) throw badRequest("Família sem titular.");
      if (!contact.taxId) throw badRequest("Titular sem CPF cadastrado.");
      const token = await createAccessLink(input.familyId, contact.id, user.id, "LINK_REDEFINICAO_SENHA_GERADO", PASSWORD_RESET_TTL_MS);
      return { token, fullName: contact.fullName };
    }),
};
