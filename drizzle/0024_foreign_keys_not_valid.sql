-- Expand/Contract: adiciona 18 foreign keys compatíveis com NOT VALID (não trava nem falha com órfãos legados).
-- Após auditar com scripts/audit-fk-orphans.ts e limpar eventuais órfãos, executar scripts/validate-fks.sql.

ALTER TABLE "projects" ADD CONSTRAINT "projects_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "people" ADD CONSTRAINT "people_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "properties" ADD CONSTRAINT "properties_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "propertyOwners" ADD CONSTRAINT "propertyOwners_propertyId_fk" FOREIGN KEY ("propertyId") REFERENCES "properties"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "companies" ADD CONSTRAINT "companies_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "companyDetails" ADD CONSTRAINT "companyDetails_companyId_fk" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "companyStakeholders" ADD CONSTRAINT "companyStakeholders_companyId_fk" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "otherAssets" ADD CONSTRAINT "otherAssets_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "documents" ADD CONSTRAINT "documents_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "documentVersions" ADD CONSTRAINT "documentVersions_documentId_fk" FOREIGN KEY ("documentId") REFERENCES "documents"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "certidoes" ADD CONSTRAINT "certidoes_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "financialProposals" ADD CONSTRAINT "financialProposals_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "portalLinks" ADD CONSTRAINT "portalLinks_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "firstAccessLinks" ADD CONSTRAINT "firstAccessLinks_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "lwrReports" ADD CONSTRAINT "lwrReports_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "familyAccess" ADD CONSTRAINT "familyAccess_familyId_fk" FOREIGN KEY ("familyId") REFERENCES "families"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "familyAccess" ADD CONSTRAINT "familyAccess_userId_fk" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE NOT VALID;
--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_userId_fk" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE NOT VALID;
