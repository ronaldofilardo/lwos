import path from "node:path";
import type { Express, Request } from "express";
import type { PublicUser } from "./session-repository";
import { userHasFamilyAccess } from "../features/access/family-access";
import { getDocumentVersionByStorageKey } from "../features/documents/document-repository";
import { getLeadRecordByStorageKey } from "../features/leads/lead-repository";
import { logError } from "../lib/logger";
import { readStoredFile, storedFileExists } from "../storage";
import { authenticateRequest } from "./auth";

const MIME_BY_EXT: Record<string, string> = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

function extractStorageKey(req: Request): string | undefined {
  const params = req.params as Record<string, string | undefined>;
  return params["0"];
}

export function registerStorageProxy(app: Express): void {
  app.get(["/api/local-storage/*", "/local-storage/*"], async (req, res) => {
    let authenticatedUser: PublicUser;
    try {
      const session = await authenticateRequest(req);
      authenticatedUser = session.user;
    } catch {
      res.status(401).send("Não autenticado.");
      return;
    }

    const storageKey = extractStorageKey(req);
    if (!storageKey) {
      res.status(400).send("Chave de storage ausente.");
      return;
    }

    const versionRow = await getDocumentVersionByStorageKey(storageKey);
    if (!versionRow) {
      const lead = await getLeadRecordByStorageKey(storageKey);
      if (!lead) {
        res.status(404).send("Arquivo não encontrado.");
        return;
      }
      if (authenticatedUser.role !== "SOCIO" && authenticatedUser.role !== "ADMIN") {
        res.status(403).send("Acesso não autorizado a este arquivo.");
        return;
      }
    } else {
      const allowed = await userHasFamilyAccess(authenticatedUser, versionRow.familyId);
      if (!allowed) {
        res.status(403).send("Acesso não autorizado a este documento.");
        return;
      }
    }

    try {
      const exists = await storedFileExists(storageKey);
      if (!exists) {
        res.status(404).send("Arquivo não encontrado.");
        return;
      }
      const buffer = await readStoredFile(storageKey);
      const ext = path.extname(storageKey).toLowerCase();
      const safeFileName = path.basename(storageKey).replace(/["\r\n]/g, "_");
      res.set("Content-Type", MIME_BY_EXT[ext] ?? "application/octet-stream");
      res.set("X-Content-Type-Options", "nosniff");
      res.set("Content-Disposition", `attachment; filename="${safeFileName}"`);
      res.set("Cache-Control", "no-store");
      res.send(buffer);
    } catch (error) {
      logError("storage_proxy.read_failed", { reason: String(error) });
      res.status(500).send("Erro ao ler arquivo.");
    }
  });
}
