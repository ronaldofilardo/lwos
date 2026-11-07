import type { FamilyRow, FamilyListItem } from "./types";
import type { ProjectObjective, ProjectStatus } from "./family-types";

export interface FamilyDTO {
  id: string;
  name: string;
  notes: string | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  status: ProjectStatus;
  objectives: ProjectObjective[];
}

export interface FamilyListDTO {
  id: string;
  name: string;
  notes: string | null;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  hasClientAccess: boolean;
  status: ProjectStatus;
  titularName: string | null;
  titularEmail: string | null;
  titularPhone: string | null;
}

export interface CreateFamilyInput {
  name: string;
  notes?: string;
  objectives: ProjectObjective[];
}

export interface SetProjectStatusInput {
  familyId: string;
  status: ProjectStatus;
}

export interface DashboardDataDTO {
  totalFamilies: number;
  totalPeople: number;
  totalDocuments: number;
  families: FamilyDashboardItemDTO[];
}

export interface FamilyDashboardItemDTO {
  id: string;
  name: string;
  updatedAt: Date;
  peopleCount: number;
  documentsCount: number;
}

export interface ManagedWealthDTO {
  properties: number;
  companies: number;
  otherAssets: number;
  total: number;
}

export interface StorageFileDTO {
  path: string;
  size: number;
  isDirectory: boolean;
}