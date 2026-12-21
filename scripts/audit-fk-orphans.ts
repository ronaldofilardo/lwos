import "dotenv/config";
import { Client } from "pg";

const FK_CHECKS: readonly { constraint: string; table: string; column: string; refTable: string; refColumn: string }[] = [
  { constraint: "projects_familyId_fk", table: "projects", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "people_familyId_fk", table: "people", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "properties_familyId_fk", table: "properties", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "propertyOwners_propertyId_fk", table: "propertyOwners", column: "propertyId", refTable: "properties", refColumn: "id" },
  { constraint: "companies_familyId_fk", table: "companies", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "companyDetails_companyId_fk", table: "companyDetails", column: "companyId", refTable: "companies", refColumn: "id" },
  { constraint: "companyStakeholders_companyId_fk", table: "companyStakeholders", column: "companyId", refTable: "companies", refColumn: "id" },
  { constraint: "otherAssets_familyId_fk", table: "otherAssets", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "documents_familyId_fk", table: "documents", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "documentVersions_documentId_fk", table: "documentVersions", column: "documentId", refTable: "documents", refColumn: "id" },
  { constraint: "certidoes_familyId_fk", table: "certidoes", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "financialProposals_familyId_fk", table: "financialProposals", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "portalLinks_familyId_fk", table: "portalLinks", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "firstAccessLinks_familyId_fk", table: "firstAccessLinks", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "lwrReports_familyId_fk", table: "lwrReports", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "familyAccess_familyId_fk", table: "familyAccess", column: "familyId", refTable: "families", refColumn: "id" },
  { constraint: "familyAccess_userId_fk", table: "familyAccess", column: "userId", refTable: "users", refColumn: "id" },
  { constraint: "sessions_userId_fk", table: "sessions", column: "userId", refTable: "users", refColumn: "id" },
];

async function runAudit() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL ausente.");
  const client = new Client({ connectionString });
  await client.connect();
  let orphansFound = 0;
  try {
    for (const check of FK_CHECKS) {
      const query = `SELECT COUNT(*)::int AS total FROM "${check.table}" child LEFT JOIN "${check.refTable}" parent ON child."${check.column}" = parent."${check.refColumn}" WHERE child."${check.column}" IS NOT NULL AND parent."${check.refColumn}" IS NULL`;
      const result = await client.query<{ total: number }>(query);
      const count = result.rows[0]?.total ?? 0;
      console.info(`${count === 0 ? "OK  " : "FAIL"} ${check.constraint} (${check.table}.${check.column} -> ${check.refTable}.${check.refColumn}): ${count}`);
      orphansFound += count;
    }
  } finally {
    await client.end();
  }
  if (orphansFound > 0) {
    console.error(`Total de órfãos encontrados: ${orphansFound}`);
    process.exitCode = 1;
  }
}

runAudit().catch(error => {
  console.error("Falha na auditoria de órfãos:", error instanceof Error ? error.message : error);
  process.exit(1);
});
