import { and, desc, eq, inArray } from "drizzle-orm";
import type { z } from "zod";
import {
  families as familiesTable,
  familyAccess,
  people,
  projectObjectives,
  projects,
  projectStatusValues,
} from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";
import { notFound } from "../_shared/errors";
import { createId } from "../_shared/ids";
import type { familyInputSchema } from "./family-types";

export {
  getClientDashboardData,
  getDashboardData,
  listClientStorageFiles,
  listStorageFiles,
  type DashboardData,
} from "./family-dashboard-repository";
export {
  getClientManagedWealth,
  getManagedWealth,
  type ManagedWealth,
} from "./managed-wealth-repository";

export async function createFamilyRecord(
  input: z.infer<typeof familyInputSchema>,
  createdBy: number
) {
  const db = await requireDatabase();
  const familyId = createId();
  const projectId = createId();
  await db.transaction(async tx => {
    await tx.insert(familiesTable).values({
      id: familyId,
      name: input.name,
      notes: input.notes,
      createdBy: String(createdBy),
    });
    await tx.insert(projects).values({ id: projectId, familyId, title: input.name });
    await tx.insert(projectObjectives).values(
      input.objectives.map(objective => ({ id: createId(), projectId, objective }))
    );
  });
  return { familyId, projectId };
}

export async function listFamilyRecords() {
  const db = await requireDatabase();
  const records = await db
    .select()
    .from(familiesTable)
    .orderBy(desc(familiesTable.updatedAt));
  if (!records.length) return [];

  const familyIds = records.map(record => record.id);
  const [accessRows, projectRows, titularRows] = await Promise.all([
    db
      .select({ familyId: familyAccess.familyId })
      .from(familyAccess)
      .where(
        and(
          inArray(familyAccess.familyId, familyIds),
          eq(familyAccess.accessRole, "CLIENTE")
        )
      ),
    db
      .select({ familyId: projects.familyId, status: projects.status })
      .from(projects)
      .where(inArray(projects.familyId, familyIds)),
    db
      .select({
        familyId: people.familyId,
        fullName: people.fullName,
        email: people.email,
        phone: people.phone,
      })
      .from(people)
      .where(and(inArray(people.familyId, familyIds), eq(people.isPrimaryContact, true))),
  ]);

  const familyIdsWithAccess = new Set(accessRows.map(row => row.familyId));
  const statusByFamily = new Map(projectRows.map(row => [row.familyId, row.status]));
  const titularByFamily = new Map(titularRows.map(row => [row.familyId, row]));

  return records.map(record => {
    const titular = titularByFamily.get(record.id);
    return {
      ...record,
      hasClientAccess: familyIdsWithAccess.has(record.id),
      status: statusByFamily.get(record.id) ?? "ATIVO",
      titularName: titular?.fullName ?? null,
      titularEmail: titular?.email ?? null,
      titularPhone: titular?.phone ?? null,
    };
  });
}

export async function getFamilyRecord(familyId: string) {
  const db = await requireDatabase();
  const [family] = await db
    .select()
    .from(familiesTable)
    .where(eq(familiesTable.id, familyId))
    .limit(1);
  if (!family) return null;

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.familyId, familyId))
    .limit(1);
  const objectiveRows = project
    ? await db
        .select()
        .from(projectObjectives)
        .where(eq(projectObjectives.projectId, project.id))
    : [];

  return {
    ...family,
    status: project?.status ?? "ATIVO",
    objectives: objectiveRows.map(row => row.objective),
  };
}

export async function setProjectStatusRecord(
  familyId: string,
  status: (typeof projectStatusValues)[number]
) {
  const db = await requireDatabase();
  const updated = await db
    .update(projects)
    .set({ status })
    .where(eq(projects.familyId, familyId))
    .returning({ id: projects.id });
  if (!updated.length) throw notFound("Projeto não encontrado.");
  return { familyId, status };
}
