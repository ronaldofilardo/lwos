import { eq } from "drizzle-orm";
import { z } from "zod";
import { familyAccess, projectStatusValues } from "../../../drizzle/schema";
import { Permission } from "../../../shared/domain/permissions";
import { TEAM_ROLES, type AppRole } from "../../../shared/domain/roles";
import { protectedProcedure, router } from "../../_core/trpc";
import { requireDatabase } from "../_shared/database";
import { badRequest } from "../_shared/errors";
import { requirePermission, requireRole } from "../access/authorization";
import { assertFamilyAccess } from "../access/family-access";
import { getConclusionBlockers, listProjectAlertLevels } from "../alerts/project-alerts-repository";
import { recordAudit, recordAuditSafe } from "../audit/audit-repository";
import { familyAccessProcedures } from "./family-access-procedures";
import { familyExportProcedures } from "./family-export-procedures";
import {
  createFamilyRecord,
  getFamilyRecord,
  listFamilyRecords,
  setProjectStatusRecord,
} from "./family-repository";
import { getFamilyTimelineRecord } from "./family-timeline-repository";
import { familyInputSchema } from "./family-types";

const FAMILY_VIEWERS: readonly AppRole[] = [...TEAM_ROLES, "CLIENTE"];

async function withAlerts<T extends { id: string }>(records: T[]) {
  const alerts = await listProjectAlertLevels(records.map(record => record.id));
  return records.map(record => ({ ...record, alerts: alerts[record.id] ?? ("NENHUM" as const) }));
}

export const familyRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    requireRole(ctx, FAMILY_VIEWERS);
    const user = ctx.user!;
    if (user.role !== "CLIENTE") return withAlerts(await listFamilyRecords());
    const db = await requireDatabase();
    const accessRows = await db.select({ familyId: familyAccess.familyId }).from(familyAccess).where(eq(familyAccess.userId, user.id));
    const records = await Promise.all(accessRows.map(entry => getFamilyRecord(entry.familyId)));
    return withAlerts(records.filter((record): record is NonNullable<typeof record> => record !== null));
  }),
  get: protectedProcedure.input(z.object({ familyId: z.string().min(1) })).query(async ({ ctx, input }) => {
    requireRole(ctx, FAMILY_VIEWERS);
    await assertFamilyAccess(ctx, input.familyId);
    return getFamilyRecord(input.familyId);
  }),
  updateStatus: protectedProcedure
    .input(z.object({ familyId: z.string().min(1), status: z.enum(projectStatusValues), justification: z.string().max(2000).optional() }))
    .mutation(async ({ ctx, input }) => {
      const user = requirePermission(ctx, Permission.FAMILY_UPDATE_STATUS);
      await assertFamilyAccess(ctx, input.familyId);
      if (input.status === "CONCLUIDO") {
        const blockers = await getConclusionBlockers(input.familyId, input.justification);
        if (blockers.length) throw badRequest(`O projeto não pode ser concluído: ${blockers.join(" ")}`);
      }
      await setProjectStatusRecord(input.familyId, input.status);
      await recordAudit({
        action: "PROJETO_STATUS_ATUALIZADO", entityType: "FAMILIA", entityId: input.familyId,
        actorUserId: user.id, familyId: input.familyId,
        metadata: { status: input.status, justification: input.justification ?? "" },
      });
      return { success: true, status: input.status };
    }),
  timeline: protectedProcedure.input(z.object({ familyId: z.string().min(1) })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return getFamilyTimelineRecord(input.familyId);
  }),
  create: protectedProcedure.input(familyInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.FAMILY_CREATE);
    const result = await createFamilyRecord(input, user.id);
    await recordAuditSafe({
      action: "FAMILIA_CRIADA", entityType: "FAMILIA", entityId: result.familyId,
      actorUserId: user.id, familyId: result.familyId,
    });
    return result;
  }),
  ...familyAccessProcedures,
  ...familyExportProcedures,
});
