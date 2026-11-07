import type { InferSelectModel } from "drizzle-orm";
import { otherAssets } from "../../../drizzle/schema";

export type AssetRow = InferSelectModel<typeof otherAssets>;

export type AssetListItem = AssetRow;