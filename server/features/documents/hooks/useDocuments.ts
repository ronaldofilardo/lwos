import {
  createDocumentRecord,
  findOrCreateDocumentRecord,
  setDocumentReferenceDate,
  getDocumentRecord,
  listDocumentRecords,
  listVersions,
  getDocumentVersionByStorageKey,
} from "../_internals/document-repository";
import { storeDocumentVersion } from "../_internals/document-upload";
import { reviewDocumentRecord, dispenseDocumentRecord } from "../_internals/document-review";
import { reconcileEntityDocuments, reconcileFamilyDocumentRequirements } from "../document-requirements";
import { recordAudit } from "../../audit/audit-repository";
import { requirePermission } from "../../access/authorization";
import { assertFamilyAccess } from "../../access/family-access";
import { Permission } from "../../../../shared/domain/permissions";
import type {
  DocumentDTO,
  DocumentListDTO,
  DocumentVersionDTO,
  CreateDocumentInput,
  UploadVersionInput,
  ReviewDocumentInput,
  DispenseDocumentInput,
  DocumentVersionByStorageKeyOutput,
} from "../dto";
import type { DocumentRow, DocumentVersionRow } from "../types";

function mapDocumentRowToDTO(row: DocumentRow, versions: DocumentVersionRow[]): DocumentDTO {
  const versionDTOs: DocumentVersionDTO[] = versions.map((v) => ({
    id: v.id,
    documentId: v.documentId,
    versionNumber: v.versionNumber,
    originalName: v.originalName,
    mimeType: v.mimeType,
    storageKey: v.storageKey,
    sha256: v.sha256,
    uploadedBy: v.uploadedBy,
    createdAt: v.createdAt,
  }));
  const latestVersion = versionDTOs.length > 0 ? versionDTOs[0] : null;
  return {
    id: row.id,
    familyId: row.familyId,
    entityType: row.entityType as DocumentDTO["entityType"],
    entityId: row.entityId,
    category: row.category,
    status: row.status,
    validUntil: row.validUntil,
    referenceDate: row.referenceDate,
    currentVersion: row.currentVersion,
    rejectionReason: row.rejectionReason,
    dispensationReason: row.dispensationReason,
    dispensationRequestedBy: row.dispensationRequestedBy,
    dispensationApprovedBy: row.dispensationApprovedBy,
    dispensedAt: row.dispensedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    versions: versionDTOs,
    latestVersion,
  };
}

function mapDocumentRowToListDTO(row: DocumentRow, latestVersion: DocumentVersionRow | null): DocumentListDTO {
  return {
    id: row.id,
    familyId: row.familyId,
    entityType: row.entityType as DocumentListDTO["entityType"],
    entityId: row.entityId,
    category: row.category,
    status: row.status,
    validUntil: row.validUntil,
    referenceDate: row.referenceDate,
    currentVersion: row.currentVersion,
    rejectionReason: row.rejectionReason,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    latestVersion: latestVersion
      ? {
          id: latestVersion.id,
          documentId: latestVersion.documentId,
          versionNumber: latestVersion.versionNumber,
          originalName: latestVersion.originalName,
          mimeType: latestVersion.mimeType,
          storageKey: latestVersion.storageKey,
          sha256: latestVersion.sha256,
          uploadedBy: latestVersion.uploadedBy,
          createdAt: latestVersion.createdAt,
        }
      : null,
  };
}

export async function buscarDocumentoPorId(documentId: string): Promise<DocumentDTO | null> {
  const document = await getDocumentRecord(documentId);
  if (!document) return null;
  const versions = await listVersions(documentId);
  return mapDocumentRowToDTO(document, versions);
}

export async function listarDocumentosDaFamilia(familyId: string): Promise<DocumentListDTO[]> {
  const rows = await listDocumentRecords(familyId);
  const results: DocumentListDTO[] = [];
  for (const row of rows) {
    const versions = await listVersions(row.id);
    const latest = versions.length > 0 ? versions[0] : null;
    results.push(mapDocumentRowToListDTO(row, latest));
  }
  return results;
}

export async function criarRequisitoDocumental(input: CreateDocumentInput): Promise<{ documentId: string }> {
  const documentId = await createDocumentRecord(input);
  return { documentId };
}

export async function buscarOuCriarRequisitoDocumental(input: CreateDocumentInput): Promise<{ documentId: string }> {
  const documentId = await findOrCreateDocumentRecord(input);
  return { documentId };
}

export async function definirDataBaseDocumento(documentId: string, referenceDate: string): Promise<{ success: boolean }> {
  await setDocumentReferenceDate(documentId, referenceDate);
  return { success: true };
}

export async function enviarVersaoDocumento(input: UploadVersionInput): Promise<{ versionNumber: number; sha256: string; storageKey: string }> {
  return storeDocumentVersion(input);
}

export async function revisarDocumento(input: ReviewDocumentInput): Promise<{ success: boolean }> {
  await reviewDocumentRecord(input);
  return { success: true };
}

export async function dispensarDocumento(input: DispenseDocumentInput): Promise<{ success: boolean }> {
  await dispenseDocumentRecord(input);
  return { success: true };
}

export async function buscarVersaoPorStorageKey(storageKey: string): Promise<DocumentVersionByStorageKeyOutput> {
  return getDocumentVersionByStorageKey(storageKey);
}

export async function reconciliarRequisitosEntidade(input: {
  familyId: string;
  entityType: "PESSOA" | "IMOVEL" | "SOCIEDADE" | "ATIVO";
  entityId: string;
  categories: readonly string[];
}): Promise<{ created: number; removed: number }> {
  return reconcileEntityDocuments({ familyId: input.familyId, entityType: input.entityType, entityId: input.entityId, categories: input.categories });
}

export async function reconciliarRequisitosFamilia(familyId: string): Promise<{ created: number; removed: number }> {
  return reconcileFamilyDocumentRequirements(familyId);
}