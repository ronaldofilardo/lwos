import { Permission } from "../../../shared/domain/permissions";
import { protectedProcedure } from "../../_core/trpc";
import { requirePermission } from "../access/authorization";
import {
  getClientDashboardData,
  getClientManagedWealth,
  getDashboardData,
  getManagedWealth,
  listClientStorageFiles,
  listStorageFiles,
} from "./family-repository";

export const familyExportProcedures = {
  getDashboard: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user!;
    if (user.role === "CLIENTE") return getClientDashboardData(user.id);
    requirePermission(ctx, Permission.FAMILY_GET_DASHBOARD);
    return getDashboardData();
  }),
  getManagedWealth: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user!;
    if (user.role === "CLIENTE") return getClientManagedWealth(user.id);
    requirePermission(ctx, Permission.FAMILY_GET_DASHBOARD);
    return getManagedWealth();
  }),
  listStorage: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user!;
    if (user.role === "CLIENTE") return listClientStorageFiles(user.id);
    requirePermission(ctx, Permission.FAMILY_LIST_STORAGE);
    return listStorageFiles();
  }),
};
