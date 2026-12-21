import { z } from "zod";
import { protectedProcedure, router } from "../../_core/trpc";
import { assertFamilyAccess } from "../access/family-access";
import { personAttachmentsProcedure } from "./person-attachments-procedure";
import { listPeopleByFamily } from "./person-repository";
import { personWriteProcedures } from "./person-write-procedures";

export const personRouter = router({
  list: protectedProcedure
    .input(z.object({ familyId: z.string() }))
    .query(async ({ ctx, input }) => {
      await assertFamilyAccess(ctx, input.familyId);
      return listPeopleByFamily(input.familyId);
    }),
  ...personWriteProcedures,
  ...personAttachmentsProcedure,
});
