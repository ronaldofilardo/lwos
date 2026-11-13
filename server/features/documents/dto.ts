import type { DocumentRow, DocumentVersionRow } from "./types";
import type { DocumentEntity } from "./document-types";

export interface DocumentDTO {
  id: string;
  familyId: string;
  entityType: DocumentEntity;
  entityId: string;
  category: string;
  status: string;
  validUntil: string | null;
  referenceDate: string | null;
  currentVersion: number;
  rejectionReason: string | null;
  dispensationReason: string | null;
  dispensationRequestedBy: string | null;
  dispensationApprovedBy: string | null;
  dispensedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  versions: DocumentVersionDTO[];
  latestVersion: DocumentVersionDTO | null;
}

export interface DocumentVersionDTO {
  id: string;
  documentId: string;
  versionNumber: number;
  originalName: string;
  mimeType: string;
  storageKey: string;
  sha256: string;
  uploadedBy: string;
  createdAt: Date;
}

export interface DocumentListDTO {
  id: string;
  familyId: string;
  entityType: DocumentEntity;
  entityId: string;
  category: string;
  status: string;
  validUntil: string | null;
  referenceDate: string | null;
  currentVersion: number;
  rejectionReason: string | null;
  createdAt: Date;
  updatedAt: Date;
  latestVersion: DocumentVersionDTO | null;
}

export interface CreateDocumentInput {
  familyId: string;
  entityType: DocumentEntity;
  entityId: string;
  category: string;
  validUntil?: string;
  referenceDate?: string;
}

export interface UploadVersionInput {
  documentId: string;
  fileName: string;
  mimeType: string;
  base64Data: string;
  userId: number;
  referenceDate?: string;
}

export interface ReviewDocumentInput {
  documentId: string;
  status: "VALIDADO" | "REJEITADO" | "NAO_POSSUI";
  rejectionReason?: string;
}

export interface DispenseDocumentInput {
  documentId: string;
  reason: string;
  requestedBy: string;
  approvedBy: string;
}

export type DocumentVersionByStorageKeyOutput = {
  familyId: string;
  documentId: string;
} | null;