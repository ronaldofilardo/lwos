-- Contract: valida as 18 foreign keys após confirmação de 0 órfãos via scripts/audit-fk-orphans.ts.

ALTER TABLE "projects" VALIDATE CONSTRAINT "projects_familyId_fk";
ALTER TABLE "people" VALIDATE CONSTRAINT "people_familyId_fk";
ALTER TABLE "properties" VALIDATE CONSTRAINT "properties_familyId_fk";
ALTER TABLE "propertyOwners" VALIDATE CONSTRAINT "propertyOwners_propertyId_fk";
ALTER TABLE "companies" VALIDATE CONSTRAINT "companies_familyId_fk";
ALTER TABLE "companyDetails" VALIDATE CONSTRAINT "companyDetails_companyId_fk";
ALTER TABLE "companyStakeholders" VALIDATE CONSTRAINT "companyStakeholders_companyId_fk";
ALTER TABLE "otherAssets" VALIDATE CONSTRAINT "otherAssets_familyId_fk";
ALTER TABLE "documents" VALIDATE CONSTRAINT "documents_familyId_fk";
ALTER TABLE "documentVersions" VALIDATE CONSTRAINT "documentVersions_documentId_fk";
ALTER TABLE "certidoes" VALIDATE CONSTRAINT "certidoes_familyId_fk";
ALTER TABLE "financialProposals" VALIDATE CONSTRAINT "financialProposals_familyId_fk";
ALTER TABLE "portalLinks" VALIDATE CONSTRAINT "portalLinks_familyId_fk";
ALTER TABLE "firstAccessLinks" VALIDATE CONSTRAINT "firstAccessLinks_familyId_fk";
ALTER TABLE "lwrReports" VALIDATE CONSTRAINT "lwrReports_familyId_fk";
ALTER TABLE "familyAccess" VALIDATE CONSTRAINT "familyAccess_familyId_fk";
ALTER TABLE "familyAccess" VALIDATE CONSTRAINT "familyAccess_userId_fk";
ALTER TABLE "sessions" VALIDATE CONSTRAINT "sessions_userId_fk";
