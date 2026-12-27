import { count, desc, inArray } from "drizzle-orm";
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

  const allFamilies = await db
    .select({
      id: familiesTable.id,
      name: familiesTable.name,
      updatedAt: familiesTable.updatedAt,
    })
    .from(familiesTable)
    .where(scoped ? inArray(familiesTable.id, allowedFamilyIds) : undefined)
    .orderBy(desc(familiesTable.updatedAt));

  if (allFamilies.length === 0) {
    return { totalFamilies: 0, totalPeople: 0, totalDocuments: 0, families: [] };
  }

  const familyIds = scoped ? allowedFamilyIds : allFamilies.map(row => row.id);
  const [peopleCounts, documentCounts] = await Promise.all([
    db
      .select({ familyId: people.familyId, count: count() })
      .from(people)
      .where(inArray(people.familyId, familyIds))
      .groupBy(people.familyId),
    db
      .select({ familyId: documents.familyId, count: count() })
      .from(documents)
      .where(inArray(documents.familyId, familyIds))
      .groupBy(documents.familyId),
  ]);

  const peopleByFamily = new Map(peopleCounts.map(row => [row.familyId, Number(row.count)]));
  const docsByFamily = new Map(documentCounts.map(row => [row.familyId, Number(row.count)]));

  let totalPeople = 0;
  let totalDocuments = 0;
  const familySummaries = allFamilies.map(familyRow => {
    const peopleCount = peopleByFamily.get(familyRow.id) ?? 0;
    const documentsCount = docsByFamily.get(familyRow.id) ?? 0;
    totalPeople += peopleCount;
    totalDocuments += documentsCount;
    return {
      id: familyRow.id,
      name: familyRow.name,
      updatedAt: familyRow.updatedAt,
      peopleCount,
      documentsCount,
    };
  });

  return {
    totalFamilies: familySummaries.length,
    totalPeople,
    totalDocuments,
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
