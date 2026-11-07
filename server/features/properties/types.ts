import type { InferSelectModel } from "drizzle-orm";
import { properties, propertyOwners } from "../../../drizzle/schema";

export type PropertyRow = InferSelectModel<typeof properties>;

export type PropertyOwnerRow = InferSelectModel<typeof propertyOwners>;

export type PropertyWithOwners = PropertyRow & {
  owners: PropertyOwnerRow[];
};

export type PropertyListItem = PropertyRow;