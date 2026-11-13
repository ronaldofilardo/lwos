import { createHash } from "node:crypto";
import { eq } from "drizzle-orm";
import { documentVersions, documents } from "../../../../drizzle/schema";
import { resolveFamilyStorageFolder } from "../../../lib/family-storage-path";
import { storagePut } from "../../../storage";
import { requireDatabase } from "../../_shared/database";
import { createId } from "../../_shared/ids";
import { badRequest, notFound } from "../../_shared/errors";
import { releaseSpouseCoupleDocs } from "../couple-docs";
import { assertIrpfUploadAllowed, syncDependentIrpfStatus } from "../dependent-irpf";
import { getDocumentRecord } from "./document-repository";
import { assertStorageSize } from "../../../../shared/validation/storage-limits";
import { withAdvisoryLock, AdvisoryLockKey } from "../../../_shared/advisory-lock";

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
]);

function resolveMimeType(fileName: string, mimeType: string): string {
  if (ALLOWED_MIME_TYPES.has(mimeType)) return mimeType;
  if (!mimeType || mimeType === "application/octet-stream") {
    const ext = fileName.toLowerCase().split(".").pop();
    switch (ext) {
      case "pdf":
        return "application/pdf";
      case "jpg":
      case "jpeg":
        return "image/jpeg";
      case "png":
        return "image/png";
      case "webp":
        return "image/webp";
      case "xlsx":
        return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    }
  }
  return mimeType;
}

export async function storeDocumentVersion(input: {
  documentId: string;
  fileName: string;
  mimeType: string;
  base64Data: string;
  userId: number;
}) {
  const mimeType = resolveMimeType(input.fileName, input.mimeType);
  if (!ALLOWED_MIME_TYPES.has(mimeType))
    throw badRequest("Tipo de arquivo não permitido.");
  const document = await getDocumentRecord(input.documentId);
  if (!document) throw notFound("Documento não encontrado.");
  await assertIrpfUploadAllowed(document);
  const bytes = Buffer.from(input.base64Data, "base64");
  try {
    assertStorageSize(bytes);
  } catch (error) {
    throw badRequest(
      error instanceof Error ? error.message : "Arquivo inválido ou maior que 5 MB."
    );
  }
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  const nextVersion = document.currentVersion + 1;

  const familyFolder = await resolveFamilyStorageFolder(document.familyId);
  const relativeKey = `${familyFolder}/${document.id}/v${nextVersion}/${input.fileName}`;

  const stored = await storagePut(relativeKey, bytes, mimeType);

  return withAdvisoryLock(
    requireDatabase(),
    "DOCUMENT_UPLOAD",
    document.id,
    async (tx) => {
      const [currentDoc] = await tx
        .select({ currentVersion: documents.currentVersion })
        .from(documents)
        .where(eq(documents.id, document.id))
        .limit(1);
      if (!currentDoc) throw notFound("Documento não encontrado.");

      const versionNumber = currentDoc.currentVersion + 1;

      await tx.insert(documentVersions).values({
        id: createId(),
        documentId: document.id,
        versionNumber,
        originalName: input.fileName,
        mimeType,
        storageKey: stored.key,
        sha256,
        uploadedBy: String(input.userId),
      });
      await tx
        .update(documents)
        .set({
          currentVersion: versionNumber,
          status: "RECEBIDO_EM_ANALISE",
          rejectionReason: null,
        })
        .where(eq(documents.id, document.id));

      await releaseSpouseCoupleDocs({
        familyId: document.familyId,
        entityType: document.entityType,
        entityId: document.entityId,
        category: document.category,
      });
      if (document.entityType === "PESSOA" && document.category === "IRPF") {
        await syncDependentIrpfStatus(document.familyId);
      }
      return { versionNumber, sha256, storageKey: stored.key };
    }
  );
}