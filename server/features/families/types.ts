import type { InferSelectModel } from "drizzle-orm";
import { families as familiesTable } from "../../../drizzle/schema";

export type FamilyRow = InferSelectModel<typeof familiesTable>;

export type FamilyWithProject = FamilyRow & {
  status: string;
  objectives: string[];
};

export type FamilyListItem = FamilyRow & {
  hasClientAccess: boolean;
  status: string;
  titularName: string | null;
  titularEmail: string | null;
  titularPhone: string | null;
};