import type { AssetCategory } from "./assets-types";

export interface AssetDTO {
  id: string;
  familyId: string;
  category: AssetCategory;
  description: string;
  declaredValue: number;
  ownerPersonId: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AssetListDTO {
  id: string;
  familyId: string;
  category: AssetCategory;
  description: string;
  declaredValue: number;
  ownerPersonId: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAssetInput {
  familyId: string;
  category: AssetCategory;
  description: string;
  declaredValue: number;
  ownerPersonId: string;
  notes?: string;
}

export interface UpdateAssetInput {
  assetId: string;
  category: AssetCategory;
  description: string;
  declaredValue: number;
  ownerPersonId: string;
  notes?: string;
}

export interface RemoveAssetInput {
  familyId: string;
  assetId: string;
}