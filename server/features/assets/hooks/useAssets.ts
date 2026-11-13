import {
  createAssetRecord,
  listAssetRecords,
  getAssetRecord,
  updateAssetRecord,
  removeAssetRecord,
} from "../_internals/assets-repository";
import type {
  AssetDTO,
  AssetListDTO,
  CreateAssetInput,
  UpdateAssetInput,
  RemoveAssetInput,
} from "../dto";
import type { AssetRow } from "../types";

function mapAssetRowToDTO(row: AssetRow): AssetDTO {
  return {
    id: row.id,
    familyId: row.familyId,
    category: row.category as AssetDTO["category"],
    description: row.description,
    declaredValue: Number(row.declaredValue),
    ownerPersonId: row.ownerPersonId,
    notes: row.notes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

function mapAssetRowToListDTO(row: AssetRow): AssetListDTO {
  return {
    id: row.id,
    familyId: row.familyId,
    category: row.category as AssetListDTO["category"],
    description: row.description,
    declaredValue: Number(row.declaredValue),
    ownerPersonId: row.ownerPersonId,
    notes: row.notes,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function buscarAtivoPorId(assetId: string): Promise<AssetDTO | null> {
  const asset = await getAssetRecord(assetId);
  if (!asset) return null;
  return mapAssetRowToDTO(asset);
}

export async function listarAtivosDaFamilia(familyId: string): Promise<AssetListDTO[]> {
  const rows = await listAssetRecords(familyId);
  return rows.map(mapAssetRowToListDTO);
}

export async function criarAtivo(input: CreateAssetInput): Promise<{ assetId: string }> {
  const assetId = await createAssetRecord(input as any);
  return { assetId };
}

export async function atualizarAtivo(input: UpdateAssetInput): Promise<{ assetId: string }> {
  return updateAssetRecord(input as any);
}

export async function removerAtivo(familyId: string, assetId: string): Promise<{ archivedDocuments: number }> {
  return removeAssetRecord(familyId, assetId);
}