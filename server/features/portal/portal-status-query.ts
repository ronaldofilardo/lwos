import { desc, eq } from "drizzle-orm";
import { documents, families, lwrReports, projects } from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";

const PORTAL_LIST_LIMIT = 200;

export async function getPortalStatusPayload(familyId: string) {
  const db = await requireDatabase();
  const [familyRows, projectRows, documentList, reports] = await Promise.all([
    db
      .select({ id: families.id, name: families.name })
      .from(families)
      .where(eq(families.id, familyId))
      .limit(1),
    db
      .select({
        id: projects.id,
        familyId: projects.familyId,
        title: projects.title,
        status: projects.status,
      })
      .from(projects)
      .where(eq(projects.familyId, familyId))
      .limit(1),
    db
      .select({
        id: documents.id,
        familyId: documents.familyId,
        entityType: documents.entityType,
        entityId: documents.entityId,
        category: documents.category,
        status: documents.status,
        currentVersion: documents.currentVersion,
        updatedAt: documents.updatedAt,
      })
      .from(documents)
      .where(eq(documents.familyId, familyId))
      .orderBy(desc(documents.updatedAt))
      .limit(PORTAL_LIST_LIMIT),
    db
      .select({
        id: lwrReports.id,
        familyId: lwrReports.familyId,
        version: lwrReports.version,
        baseDate: lwrReports.baseDate,
        canvaUrl: lwrReports.canvaUrl,
        presentationFileKey: lwrReports.presentationFileKey,
        createdAt: lwrReports.createdAt,
      })
      .from(lwrReports)
      .where(eq(lwrReports.familyId, familyId))
      .orderBy(desc(lwrReports.createdAt))
      .limit(PORTAL_LIST_LIMIT),
  ]);

  return {
    family: familyRows[0] ?? null,
    project: projectRows[0] ?? null,
    documents: documentList,
    reports,
  };
}
