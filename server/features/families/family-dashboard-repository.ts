import { count, desc, eq, inArray } from "drizzle-orm";
import {
  documents,
  families as familiesTable,
  fileBlobs,
  people,
} from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";
import { getClientFamilyIds } from "./managed-wealth-repository";

export interface DashboardData {
  totalFamilies: number;
  totalPeople: number;
  totalDocuments: number;
  families: {
    id: string;
    name: string;
    updatedAt: Date;
    peopleCount: number;
    documentsCount: number;
  }[];
}

export async function getDashboardData(
  allowedFamilyIds?: string[]
): Promise<DashboardData> {
  const db = await requireDatabase();
  const scoped = allowedFamilyIds !== undefined;
  if (scoped && allowedFamilyIds.length === 0) {
    return { totalFamilies: 0, totalPeople: 0, totalDocuments: 0, families: [] };
  }

  const allFamilies = scoped
    ? await db
        .select()
        .from(familiesTable)
        .where(inArray(familiesTable.id, allowedFamilyIds))
        .orderBy(desc(familiesTable.updatedAt))
    : await db
        .select()
        .from(familiesTable)
        .orderBy(desc(familiesTable.updatedAt));

  const familySummaries = [];
  let totalPeople = 0;
  let totalDocuments = 0;
  for (const familyRow of allFamilies) {
    const [{ count: peopleCount }] = await db
      .select({ count: count() })
      .from(people)
      .where(eq(people.familyId, familyRow.id));
    const [{ count: documentsCount }] = await db
      .select({ count: count() })
      .from(documents)
      .where(eq(documents.familyId, familyRow.id));
    familySummaries.push({
      id: familyRow.id,
      name: familyRow.name,
      updatedAt: familyRow.updatedAt,
      peopleCount: Number(peopleCount),
      documentsCount: Number(documentsCount),
    });
    totalPeople += Number(peopleCount);
    totalDocuments += Number(documentsCount);
  }

  if (scoped) {
    return {
      totalFamilies: familySummaries.length,
      totalPeople,
      totalDocuments,
      families: familySummaries,
    };
  }

  const [{ count: totalFamilies }] = await db.select({ count: count() }).from(familiesTable);
  const [{ count: totalPeopleAll }] = await db.select({ count: count() }).from(people);
  const [{ count: totalDocumentsAll }] = await db.select({ count: count() }).from(documents);
  return {
    totalFamilies: Number(totalFamilies),
    totalPeople: Number(totalPeopleAll),
    totalDocuments: Number(totalDocumentsAll),
    families: familySummaries,
  };
}

export async function getClientDashboardData(userId: number) {
  return getDashboardData(await getClientFamilyIds(userId));
}

export async function listStorageFiles(
  allowedFolders?: string[]
): Promise<{ path: string; size: number; isDirectory: boolean }[]> {
  const db = await requireDatabase();
  const allKeys = await db
    .select({ key: fileBlobs.key, sizeBytes: fileBlobs.sizeBytes })
    .from(fileBlobs);

  const folderMap = new Map<string, number>();
  for (const { key, sizeBytes } of allKeys) {
    const folderName = key.split("/")[0];
    if (!folderName) continue;
    folderMap.set(folderName, (folderMap.get(folderName) ?? 0) + (sizeBytes ?? 0));
  }

  const targetFolders =
    allowedFolders !== undefined ? allowedFolders : Array.from(folderMap.keys());
  return targetFolders
    .filter(folder => folderMap.has(folder))
    .map(folder => ({
      path: folder,
      size: folderMap.get(folder) ?? 0,
      isDirectory: true,
    }));
}

export async function listClientStorageFiles(userId: number) {
  const allowedFamilyIds = await getClientFamilyIds(userId);
  if (allowedFamilyIds.length === 0) return [];
  const { resolveFamilyStorageFolder } = await import("../../lib/family-storage-path");
  const folders = await Promise.all(
    allowedFamilyIds.map(familyId => resolveFamilyStorageFolder(familyId))
  );
  return listStorageFiles(folders);
}
