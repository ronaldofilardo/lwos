import { desc, eq, count, inArray, and, notInArray, sum } from "drizzle-orm";
import {
  families as familiesTable,
  projects,
  projectObjectives,
  projectStatusValues,
  people,
  documents,
  familyAccess,
  fileBlobs,
  properties,
  companies,
  companyDetails,
  otherAssets,
} from "../../../../drizzle/schema";
import { toNumberOrNull } from "../../../../shared/domain/company-valuation";
import { createId } from "../../_shared/ids";
import { requireDatabase } from "../../_shared/database";
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import type { z } from "zod";
import type { familyInputSchema } from "../family-types";

export async function createFamilyRecord(
  input: z.infer<typeof familyInputSchema>,
  createdBy: number,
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
  const records = await db.select().from(familiesTable).orderBy(desc(familiesTable.updatedAt));
  if (!records.length) return [];

  const familyIds = records.map(r => r.id);

  const accessRows = await db
    .select({ familyId: familyAccess.familyId })
    .from(familyAccess)
    .where(and(inArray(familyAccess.familyId, familyIds), eq(familyAccess.accessRole, "CLIENTE")));
  const familyIdsWithAccess = new Set(accessRows.map(r => r.familyId));

  const projectRows = await db
    .select({ familyId: projects.familyId, status: projects.status })
    .from(projects)
    .where(inArray(projects.familyId, familyIds));
  const statusByFamily = new Map(projectRows.map(r => [r.familyId, r.status]));

  const titularRows = await db
    .select({
      familyId: people.familyId,
      fullName: people.fullName,
      email: people.email,
      phone: people.phone,
    })
    .from(people)
    .where(and(inArray(people.familyId, familyIds), eq(people.isPrimaryContact, true)));
  const titularByFamily = new Map(titularRows.map(r => [r.familyId, r]));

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
  const result = await db.select().from(familiesTable).where(eq(familiesTable.id, familyId)).limit(1);
  const family = result[0] ?? null;
  if (!family) return null;

  const projectRows = await db
    .select()
    .from(projects)
    .where(eq(projects.familyId, familyId))
    .limit(1);
  const project = projectRows[0] ?? null;
  const objectiveRows = project
    ? await db.select().from(projectObjectives).where(eq(projectObjectives.projectId, project.id))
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
  if (!updated.length) throw new Error("Projeto não encontrado.");
  return { familyId, status };
}

export interface DashboardData {
  totalFamilies: number;
  totalPeople: number;
  totalDocuments: number;
  families: { id: string; name: string; updatedAt: Date; peopleCount: number; documentsCount: number }[];
}

async function getClientFamilyIds(userId: number): Promise<string[]> {
  const db = await requireDatabase();
  const access = await db.select({ familyId: familyAccess.familyId }).from(familyAccess).where(eq(familyAccess.userId, userId));
  return access.map(a => a.familyId);
}

export async function getDashboardData(allowedFamilyIds?: string[]) {
  const db = await requireDatabase();
  const scoped = allowedFamilyIds !== undefined;
  if (scoped && allowedFamilyIds.length === 0) {
    return { totalFamilies: 0, totalPeople: 0, totalDocuments: 0, families: [] };
  }

  const allFamilies = scoped
    ? await db.select().from(familiesTable).where(inArray(familiesTable.id, allowedFamilyIds)).orderBy(desc(familiesTable.updatedAt))
    : await db.select().from(familiesTable).orderBy(desc(familiesTable.updatedAt));

  const families = [];
  let totalPeople = 0;
  let totalDocuments = 0;
  for (const f of allFamilies) {
    const [{ count: peopleCount }] = await db.select({ count: count() }).from(people).where(eq(people.familyId, f.id));
    const [{ count: documentsCount }] = await db.select({ count: count() }).from(documents).where(eq(documents.familyId, f.id));
    families.push({ id: f.id, name: f.name, updatedAt: f.updatedAt, peopleCount: Number(peopleCount), documentsCount: Number(documentsCount) });
    totalPeople += Number(peopleCount);
    totalDocuments += Number(documentsCount);
  }

  if (scoped) {
    return { totalFamilies: families.length, totalPeople, totalDocuments, families };
  }

  const [{ count: totalFamilies }] = await db.select({ count: count() }).from(familiesTable);
  const [{ count: totalPeopleAll }] = await db.select({ count: count() }).from(people);
  const [{ count: totalDocumentsAll }] = await db.select({ count: count() }).from(documents);
  return { totalFamilies, totalPeople: totalPeopleAll, totalDocuments: totalDocumentsAll, families };
}

export async function getClientDashboardData(userId: number) {
  const allowedFamilyIds = await getClientFamilyIds(userId);
  return getDashboardData(allowedFamilyIds);
}

export interface ManagedWealth {
  properties: number;
  companies: number;
  otherAssets: number;
  total: number;
}

const EMPTY_MANAGED_WEALTH: ManagedWealth = {
  properties: 0,
  companies: 0,
  otherAssets: 0,
  total: 0,
};

const round2 = (value: number) =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export async function getManagedWealth(
  allowedFamilyIds?: string[]
): Promise<ManagedWealth> {
  const db = await requireDatabase();
  if (allowedFamilyIds !== undefined && allowedFamilyIds.length === 0) {
    return { ...EMPTY_MANAGED_WEALTH };
  }

  const projectRows = await db
    .select({ familyId: projects.familyId, status: projects.status })
    .from(projects);
  const inactiveFamilyIds = projectRows
    .filter(row => row.status !== "ATIVO")
    .map(row => row.familyId);

  const [propertyRow] = await db
    .select({ total: sum(properties.marketValue) })
    .from(properties)
    .where(
      and(
        allowedFamilyIds
          ? inArray(properties.familyId, allowedFamilyIds)
          : undefined,
        inactiveFamilyIds.length
          ? notInArray(properties.familyId, inactiveFamilyIds)
          : undefined
      )
    );

  const [companyRow] = await db
    .select({ balance: sum(companyDetails.estimatedMarketValue) })
    .from(companyDetails)
    .innerJoin(companies, eq(companies.id, companyDetails.companyId))
    .where(
      and(
        allowedFamilyIds
          ? inArray(companies.familyId, allowedFamilyIds)
          : undefined,
        inactiveFamilyIds.length
          ? notInArray(companies.familyId, inactiveFamilyIds)
          : undefined
      )
    );

  const [assetRow] = await db
    .select({ total: sum(otherAssets.declaredValue) })
    .from(otherAssets)
    .where(
      and(
        allowedFamilyIds
          ? inArray(otherAssets.familyId, allowedFamilyIds)
          : undefined,
        inactiveFamilyIds.length
          ? notInArray(otherAssets.familyId, inactiveFamilyIds)
          : undefined
      )
    );

  const propertiesTotal = toNumberOrNull(propertyRow?.total) ?? 0;
  const companiesTotal = toNumberOrNull(companyRow?.balance) ?? 0;
  const otherAssetsTotal = toNumberOrNull(assetRow?.total) ?? 0;

  return {
    properties: round2(propertiesTotal),
    companies: round2(companiesTotal),
    otherAssets: round2(otherAssetsTotal),
    total: round2(propertiesTotal + companiesTotal + otherAssetsTotal),
  };
}

export async function getClientManagedWealth(userId: number) {
  return getManagedWealth(await getClientFamilyIds(userId));
}

export async function listStorageFiles(allowedFolders?: string[]): Promise<{ path: string; size: number; isDirectory: boolean }[]> {
  const db = await requireDatabase();

  const allKeys = await db.select({ key: fileBlobs.key, sizeBytes: fileBlobs.sizeBytes }).from(fileBlobs);

  const folderMap = new Map<string, { size: number; fileCount: number }>();

  for (const { key, sizeBytes } of allKeys) {
    const parts = key.split("/");
    if (parts.length === 0) continue;

    const folderName = parts[0];
    const fileName = parts.slice(1).join("/") || "";

    if (!folderMap.has(folderName)) {
      folderMap.set(folderName, { size: 0, fileCount: 0 });
    }
    folderMap.get(folderName)!.size += (sizeBytes ?? 0);
    folderMap.get(folderName)!.fileCount += 1;
  }

  const result: { path: string; size: number; isDirectory: boolean }[] = [];

  if (allowedFolders !== undefined) {
    for (const folder of allowedFolders) {
      const info = folderMap.get(folder);
      if (info) {
        result.push({
          path: folder,
          size: info.size,
          isDirectory: true,
        });
      }
    }
  } else {
    for (const [folderName, info] of folderMap) {
      result.push({
        path: folderName,
        size: info.size,
        isDirectory: true,
      });
    }
  }

  return result;
}

export async function listClientStorageFiles(userId: number) {
  const allowedFamilyIds = await getClientFamilyIds(userId);
  if (allowedFamilyIds.length === 0) return [];
  const { resolveFamilyStorageFolder } = await import("../../../lib/family-storage-path");
  const folders = await Promise.all(allowedFamilyIds.map(id => resolveFamilyStorageFolder(id)));
  return listStorageFiles(folders);
}