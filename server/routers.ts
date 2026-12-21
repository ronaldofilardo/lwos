import { COOKIE_NAME } from "../shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { revokeSessionByJti } from "./_core/session-repository";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { companyRouter } from "./features/companies/company-router";
import { documentRouter } from "./features/documents/document-router";
import { familyRouter } from "./features/families/family-router";
import { lwrRouter } from "./features/reports/lwr-router";
import { personRouter } from "./features/people/person-router";
import { portalRouter } from "./features/portal/portal-router";
import { propertyRouter } from "./features/properties/property-router";
import { userRouter } from "./features/users/user-router";
import { auditRouter } from "./features/audit/audit-router";
import { firstAccessRouter } from "./features/people/first-access-router";
import { assetRouter } from "./features/assets/assets-router";
import { proposalRouter } from "./features/proposals/proposal-router";
import { leadRouter } from "./features/leads/lead-router";
import { certidaoRouter } from "./features/certidoes/certidao-router";
import { calculationsRouter } from "./features/calculations/calculations-router";
import { addressRouter } from "./features/address/address-router";
import { birthdayRouter } from "./features/birthdays/birthday-router";
import { setupRouter } from "./features/setup/setup-router";
import { alertsRouter } from "./features/alerts/alerts-router";

export const appRouter = router({
  system: systemRouter,
  alerts: alertsRouter,
  address: addressRouter,
  birthdays: birthdayRouter,
  auth: router({
    me: publicProcedure.query(({ ctx }) => {
      if (!ctx.user) return null;
      return {
        id: ctx.user.id,
        name: ctx.user.name,
        email: ctx.user.email,
        role: ctx.user.role,
        lastSignedIn: ctx.user.lastSignedIn,
      };
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      if (ctx.sessionJti && ctx.user) {
        await revokeSessionByJti(ctx.sessionJti, "LOGOUT");
      }
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  families: familyRouter,
  people: personRouter,
  firstAccess: firstAccessRouter,
  documents: documentRouter,
  certidoes: certidaoRouter,
  properties: propertyRouter,
  companies: companyRouter,
  calculations: calculationsRouter,
  assets: assetRouter,
  proposals: proposalRouter,
  leads: leadRouter,
  portal: portalRouter,
  lwr: lwrRouter,
  users: userRouter,
  audit: auditRouter,
  setup: setupRouter,
});

export type AppRouter = typeof appRouter;
