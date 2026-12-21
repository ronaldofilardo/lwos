import { eq, inArray } from "drizzle-orm";
import { companies, companyDetails, people, properties } from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";
import { computePersonCategories } from "./person-document-categories";
import {
  computeCompanyCategories,
  computePropertyCategories,
  reconcileEntityDocuments,
  type ReconcileResult,
  type RequirementInput,
} from "./document-requirements";

export async function reconcileFamilyDocumentRequirements(
  familyId: string
): Promise<ReconcileResult> {
  const db = await requireDatabase();
  const [peopleRows, propertyRows, companyRows] = await Promise.all([
    db.select({ id: people.id, vinculo: people.vinculo, civilStatus: people.civilStatus }).from(people).where(eq(people.familyId, familyId)),
    db.select({ id: properties.id, kind: properties.kind, hasRegistration: properties.hasRegistration }).from(properties).where(eq(properties.familyId, familyId)),
    db.select({ id: companies.id, isOffshore: companies.isOffshore }).from(companies).where(eq(companies.familyId, familyId)),
  ]);
  const detailRows = companyRows.length
    ? await db
        .select({ companyId: companyDetails.companyId, societaryType: companyDetails.societaryType })
        .from(companyDetails)
        .where(inArray(companyDetails.companyId, companyRows.map(row => row.id)))
    : [];
  const societaryByCompany = new Map(detailRows.map(row => [row.companyId, row.societaryType]));

  let created = 0;
  let removed = 0;
  const reconcile = async (input: Omit<RequirementInput, "familyId">) => {
    const result = await reconcileEntityDocuments({ familyId, ...input });
    created += result.created;
    removed += result.removed;
  };

  for (const person of peopleRows) {
    await reconcile({
      entityType: "PESSOA", entityId: person.id,
      categories: computePersonCategories({ vinculo: person.vinculo, civilStatus: person.civilStatus }),
    });
  }
  for (const property of propertyRows) {
    await reconcile({ entityType: "IMOVEL", entityId: property.id, categories: computePropertyCategories(property) });
  }
  for (const company of companyRows) {
    await reconcile({
      entityType: "SOCIEDADE", entityId: company.id,
      categories: computeCompanyCategories({
        isOffshore: company.isOffshore,
        societaryType: societaryByCompany.get(company.id) ?? null,
      }),
    });
  }
  return { created, removed };
}
