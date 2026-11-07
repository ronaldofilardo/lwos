import {
  createFamilyRecord,
  listFamilyRecords,
  getFamilyRecord,
  setProjectStatusRecord,
  getDashboardData,
  getClientDashboardData,
  getManagedWealth,
  getClientManagedWealth,
  listStorageFiles,
  listClientStorageFiles,
} from "./_internals/family-repository";
import type {
  FamilyDTO,
  FamilyListDTO,
  CreateFamilyInput,
  SetProjectStatusInput,
  DashboardDataDTO,
  FamilyDashboardItemDTO,
  ManagedWealthDTO,
  StorageFileDTO,
} from "./dto";
import type { FamilyRow, FamilyListItem, FamilyWithProject } from "./types";

function mapFamilyRowToDTO(row: FamilyRow): FamilyDTO {
  return {
    id: row.id,
    name: row.name,
    notes: row.notes,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    status: row.status as FamilyDTO["status"],
    objectives: row.objectives ?? [],
  };
}

function mapFamilyListItemToDTO(item: FamilyListItem): FamilyListDTO {
  return {
    id: item.id,
    name: item.name,
    notes: item.notes,
    createdBy: item.createdBy,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    hasClientAccess: item.hasClientAccess,
    status: item.status as FamilyListDTO["status"],
    titularName: item.titularName,
    titularEmail: item.titularEmail,
    titularPhone: item.titularPhone,
  };
}

function mapFamilyWithProjectToDTO(family: FamilyWithProject): FamilyDTO {
  return {
    id: family.id,
    name: family.name,
    notes: family.notes,
    createdBy: family.createdBy,
    createdAt: family.createdAt,
    updatedAt: family.updatedAt,
    status: family.status as FamilyDTO["status"],
    objectives: family.objectives,
  };
}

export async function criarFamilia(input: CreateFamilyInput, createdBy: number): Promise<{ familyId: string; projectId: string }> {
  return createFamilyRecord(input, createdBy);
}

export async function listarFamilias(): Promise<FamilyListDTO[]> {
  const rows = await listFamilyRecords();
  return rows.map(mapFamilyListItemToDTO);
}

export async function buscarFamiliaPorId(familyId: string): Promise<FamilyDTO | null> {
  const family = await getFamilyRecord(familyId);
  if (!family) return null;
  return mapFamilyWithProjectToDTO(family);
}

export async function definirStatusProjeto(input: SetProjectStatusInput): Promise<{ familyId: string; status: string }> {
  return setProjectStatusRecord(input.familyId, input.status);
}

export async function obterDashboard(allowedFamilyIds?: string[]): Promise<DashboardDataDTO> {
  return getDashboardData(allowedFamilyIds);
}

export async function obterDashboardCliente(userId: number): Promise<DashboardDataDTO> {
  return getClientDashboardData(userId);
}

export async function obterPatrimonioGestao(allowedFamilyIds?: string[]): Promise<ManagedWealthDTO> {
  return getManagedWealth(allowedFamilyIds);
}

export async function obterPatrimonioGestaoCliente(userId: number): Promise<ManagedWealthDTO> {
  return getClientManagedWealth(userId);
}

export async function listarArquivosStorage(allowedFolders?: string[]): Promise<StorageFileDTO[]> {
  return listStorageFiles(allowedFolders);
}

export async function listarArquivosStorageCliente(userId: number): Promise<StorageFileDTO[]> {
  return listClientStorageFiles(userId);
}