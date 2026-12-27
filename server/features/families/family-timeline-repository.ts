import { and, count, desc, eq, gt, isNull } from "drizzle-orm";
import {
  documents,
  families,
  familyAccess,
  financialProposals,
  leads,
  lwrReports,
  otherAssets,
  people,
  portalLinks,
  companies,
  properties,
} from "../../../drizzle/schema";
import { requireDatabase } from "../_shared/database";
import { isResolvedDocumentStatus } from "../../../shared/domain/document-status";
import { buildProcessTimeline, type ProcessTimeline } from "./family-timeline";

function isResolved(status: string): boolean {
  return isResolvedDocumentStatus(status);
}

async function fetchTimelineRecords(db: Awaited<ReturnType<typeof requireDatabase>>, familyId: string) {
  const [leadRows, documentRows, proposalRows] = await Promise.all([
    db.select({ id: leads.id, status: leads.status, createdAt: leads.createdAt, updatedAt: leads.updatedAt })
      .from(leads).where(eq(leads.familyId, familyId)).orderBy(desc(leads.createdAt)).limit(1),
    db.select({ status: documents.status }).from(documents).where(eq(documents.familyId, familyId)),
    db.select({
      id: financialProposals.id, status: financialProposals.status,
      createdAt: financialProposals.createdAt, acceptedAt: financialProposals.acceptedAt,
    }).from(financialProposals).where(eq(financialProposals.familyId, familyId))
      .orderBy(desc(financialProposals.createdAt)).limit(1),
  ]);
  return { lead: leadRows[0] ?? null, documentRows, proposal: proposalRows[0] ?? null };
}

async function fetchTimelineCounts(db: Awaited<ReturnType<typeof requireDatabase>>, familyId: string) {
  const [
    [peopleRow], [titularRow], [propertiesRow], [companiesRow],
    [assetsRow], [lwrRow], [clientAccessRow], [activePortalRow],
  ] = await Promise.all([
    db.select({ total: count() }).from(people).where(eq(people.familyId, familyId)),
    db.select({ total: count() }).from(people).where(and(eq(people.familyId, familyId), eq(people.isPrimaryContact, true))),
    db.select({ total: count() }).from(properties).where(eq(properties.familyId, familyId)),
    db.select({ total: count() }).from(companies).where(eq(companies.familyId, familyId)),
    db.select({ total: count() }).from(otherAssets).where(eq(otherAssets.familyId, familyId)),
    db.select({ total: count() }).from(lwrReports).where(eq(lwrReports.familyId, familyId)),
    db.select({ total: count() }).from(familyAccess).where(and(eq(familyAccess.familyId, familyId), eq(familyAccess.accessRole, "CLIENTE"))),
    db.select({ total: count() }).from(portalLinks).where(and(eq(portalLinks.familyId, familyId), isNull(portalLinks.revokedAt), gt(portalLinks.expiresAt, new Date()))),
  ]);
  return {
    peopleTotal: Number(peopleRow.total),
    hasTitular: Number(titularRow.total) > 0,
    properties: Number(propertiesRow.total),
    companies: Number(companiesRow.total),
    assets: Number(assetsRow.total),
    lwrVersions: Number(lwrRow.total),
    hasClientAccess: Number(clientAccessRow.total) > 0,
    activePortalLinks: Number(activePortalRow.total),
  };
}

/**
 * Agrega o estado do processo (interesse → portal) para montar a timeline
 * da Visão Unificada. Consultas em paralelo por entidade — evita N+1.
 */
export async function getFamilyTimelineRecord(familyId: string): Promise<ProcessTimeline | null> {
  const db = await requireDatabase();
  const [family] = await db
    .select({ id: families.id, createdAt: families.createdAt })
    .from(families)
    .where(eq(families.id, familyId))
    .limit(1);
  if (!family) return null;

  const [{ lead, documentRows, proposal }, counts] = await Promise.all([
    fetchTimelineRecords(db, familyId),
    fetchTimelineCounts(db, familyId),
  ]);
  const resolved = documentRows.filter(row => isResolved(row.status)).length;

  return buildProcessTimeline({
    family: { id: family.id, createdAt: family.createdAt },
    // leads não têm coluna reviewedAt; updatedAt aproxima o momento da análise.
    lead: lead ? { id: lead.id, status: lead.status, createdAt: lead.createdAt, reviewedAt: lead.updatedAt } : null,
    people: { total: counts.peopleTotal, hasTitular: counts.hasTitular },
    patrimony: { properties: counts.properties, companies: counts.companies, assets: counts.assets },
    documents: { total: documentRows.length, resolved },
    lwr: { versions: counts.lwrVersions },
    proposal,
    access: { hasClientAccess: counts.hasClientAccess, activePortalLinks: counts.activePortalLinks },
  });
}
