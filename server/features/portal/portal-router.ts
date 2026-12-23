import { createHash, randomBytes } from "node:crypto";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { z } from "zod";
import { documents, families, lwrReports, portalLinks, projects } from "../../../drizzle/schema";
import { Permission } from "../../../shared/domain/permissions";
import { ENV } from "../../_core/env";
import { checkRateLimit } from "../../_core/rateLimit";
import { getAllowedOrigins } from "../../_core/securityHeaders";
import { protectedProcedure, publicProcedure, router } from "../../_core/trpc";
import { requireDatabase } from "../_shared/database";
import { badRequest, notFound } from "../_shared/errors";
import { createId } from "../_shared/ids";
import { requirePermission } from "../access/authorization";
import { assertFamilyAccess } from "../access/family-access";
import { recordAudit } from "../audit/audit-repository";
import { getDocumentRecord } from "../documents/document-repository";
import { storeDocumentVersion } from "../documents/document-upload";

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

function resolveTrustedOrigin(origin: string, reqHost: string | undefined): string {
  const parsed = new URL(origin);
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
    throw badRequest("Origem do portal inválida.");
  }
  const normalized = parsed.origin.replace(/\/+$/, "");
  if (!reqHost && !ENV.isProduction) return normalized;
  if (parsed.host === reqHost) return normalized;
  if (getAllowedOrigins().has(normalized)) return normalized;
  throw badRequest("Origem do portal não autorizada.");
}

async function getActivePortalLink(token: string) {
  const db = await requireDatabase();
  const [link] = await db
    .select()
    .from(portalLinks)
    .where(and(eq(portalLinks.tokenHash, hashToken(token)), isNull(portalLinks.revokedAt), gt(portalLinks.expiresAt, new Date())))
    .limit(1);
  return link ?? null;
}

export const portalRouter = router({
  createLink: protectedProcedure
    .input(z.object({ familyId: z.string(), origin: z.string().url() }))
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.PORTAL_CREATE_LINK);
      await assertFamilyAccess(ctx, input.familyId);
      const headers = ctx.req?.headers;
      const host = headers?.["x-forwarded-host"] ?? headers?.host;
      const safeOrigin = resolveTrustedOrigin(input.origin, Array.isArray(host) ? host[0] : host);
      const token = randomBytes(24).toString("base64url");
      const db = await requireDatabase();
      const linkId = createId();
      await db.insert(portalLinks).values({
        id: linkId, familyId: input.familyId, tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), createdBy: String(user.id),
      });
      await recordAudit({ action: "LINK_PORTAL_GERADO", entityType: "FAMILIA", entityId: input.familyId, actorUserId: user.id, familyId: input.familyId });
      return { id: linkId, url: `${safeOrigin}/portal/${token}`, expiresInDays: 7 };
    }),
  listLinks: protectedProcedure.input(z.object({ familyId: z.string() })).query(async ({ ctx, input }) => {
    requirePermission(ctx, Permission.PORTAL_LIST_LINKS);
    await assertFamilyAccess(ctx, input.familyId);
    const db = await requireDatabase();
    return db
      .select({ id: portalLinks.id, expiresAt: portalLinks.expiresAt, revokedAt: portalLinks.revokedAt, createdAt: portalLinks.createdAt })
      .from(portalLinks).where(eq(portalLinks.familyId, input.familyId)).orderBy(desc(portalLinks.createdAt));
  }),
  revokeLink: protectedProcedure.input(z.object({ linkId: z.string() })).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PORTAL_REVOKE_LINK);
    const db = await requireDatabase();
    const [link] = await db.select().from(portalLinks).where(eq(portalLinks.id, input.linkId)).limit(1);
    if (!link) throw notFound("Link não encontrado.");
    await assertFamilyAccess(ctx, link.familyId);
    await db.update(portalLinks).set({ revokedAt: new Date() }).where(eq(portalLinks.id, input.linkId));
    await recordAudit({ action: "LINK_PORTAL_REVOGADO", entityType: "FAMILIA", entityId: link.familyId, actorUserId: user.id, familyId: link.familyId });
    return { success: true };
  }),
  status: publicProcedure.input(z.object({ token: z.string().min(16) })).query(async ({ ctx, input }) => {
    checkRateLimit(`portal:status:${ctx.req.ip ?? "unknown"}`, 30);
    const link = await getActivePortalLink(input.token);
    if (!link) throw notFound("Link inválido, revogado ou expirado.");
    const db = await requireDatabase();
    const [family] = await db.select().from(families).where(eq(families.id, link.familyId)).limit(1);
    const [project] = await db.select().from(projects).where(eq(projects.familyId, link.familyId)).limit(1);
    const documentList = await db.select().from(documents).where(eq(documents.familyId, link.familyId));
    const reports = await db.select().from(lwrReports).where(eq(lwrReports.familyId, link.familyId));
    return { family, project, documents: documentList, reports };
  }),
  uploadDocument: publicProcedure
    .input(z.object({ token: z.string().min(16), documentId: z.string(), fileName: z.string(), mimeType: z.string(), base64Data: z.string() }))
    .mutation(async ({ ctx, input }) => {
      checkRateLimit(`portal:upload:${ctx.req.ip ?? "unknown"}`, 15);
      const link = await getActivePortalLink(input.token);
      if (!link) throw notFound("Link inválido, revogado ou expirado.");
      const document = await getDocumentRecord(input.documentId);
      if (!document || document.familyId !== link.familyId) throw badRequest("Documento não autorizado.");
      const result = await storeDocumentVersion({ ...input, userId: 0 });
      await recordAudit({ action: "VERSAO_DOCUMENTO_ENVIADA_PORTAL", entityType: "DOCUMENTO", entityId: input.documentId, familyId: link.familyId, metadata: { version: result.versionNumber } });
      return result;
    }),
});
