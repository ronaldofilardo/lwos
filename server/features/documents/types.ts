import type { InferSelectModel } from "drizzle-orm";
import { documents, documentVersions } from "../../../drizzle/schema";

export type DocumentRow = InferSelectModel<typeof documents>;

export type DocumentVersionRow = InferSelectModel<typeof documentVersions>;

export type DocumentWithVersions = DocumentRow & {
  versions: DocumentVersionRow[];
};

export type DocumentListItem = DocumentRow & {
  latestVersion: DocumentVersionRow | null;
};