import type { InferSelectModel } from "drizzle-orm";
import { people } from "../../../drizzle/schema";

export type PersonRow = InferSelectModel<typeof people>;

export type PersonListItem = PersonRow;