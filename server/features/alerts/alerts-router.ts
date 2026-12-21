import { z } from "zod";
import { protectedProcedure, router } from "../../_core/trpc";
import { assertFamilyAccess } from "../access/family-access";
import { getProjectAlertSummary } from "./project-alerts-repository";

export const alertsRouter = router({
  list: protectedProcedure
    .input(z.object({ familyId: z.string() }))
    .query(async ({ ctx, input }) => {
      await assertFamilyAccess(ctx, input.familyId);
      const summary = await getProjectAlertSummary(input.familyId);
      const vermelhos = summary.redCertidoes.map((message, index) => ({
        id: `red-${index}`,
        message,
        action: "Renovar ou justificar em Documentos e Certidões",
      }));
      const amarelos = summary.blockers
        .filter(blocker => !summary.redCertidoes.includes(blocker))
        .map((message, index) => ({
          id: `yellow-${index}`,
          message,
          action: "Verificar e resolver",
        }));
      return { vermelhos, amarelos };
    }),
});

