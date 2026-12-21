import { buildDocumentSections, groupDocumentsByMember } from "./groupDocuments";

type DocumentRow = Parameters<typeof groupDocumentsByMember>[0][number];
type CertidaoEntry = { documentId: string | null; scope: DocumentRow["entityType"]; subjectId: string };
type MemberSelection = { type: "PESSOA" | "SOCIEDADE"; id: string } | null;

type BuildViewParams = {
  documents?: DocumentRow[];
  certidoes?: CertidaoEntry[];
  familyName?: string | null;
  people?: Parameters<typeof groupDocumentsByMember>[1]["people"];
  properties?: Array<{ id: string; description: string }>;
  companies?: Array<{ id: string; legalName: string }>;
  assets?: Array<{ id: string; description: string }>;
  selectedMember: MemberSelection;
  viewType: "DOCUMENTOS" | "CERTIDOES";
};

export function buildDocumentPanelView(params: BuildViewParams) {
  const certidaoByDocId = new Map(
    (params.certidoes ?? []).filter(row => row.documentId).map(row => [row.documentId as string, row])
  );
  const matrixDocuments = (params.documents ?? []).map(doc => {
    if (doc.entityType !== "CERTIDAO") return doc;
    const certidao = certidaoByDocId.get(doc.id);
    return certidao ? { ...doc, entityType: certidao.scope, entityId: certidao.subjectId, isCertidao: true } : doc;
  });

  const groups = groupDocumentsByMember(matrixDocuments, {
    familyName: params.familyName ?? null,
    people: params.people ?? [],
    properties: (params.properties ?? []).map(property => ({ id: property.id, description: property.description })),
    companies: (params.companies ?? []).map(company => ({ id: company.id, legalName: company.legalName })),
    assets: (params.assets ?? []).map(asset => ({ id: asset.id, description: asset.description })),
  });
  const memberGroups = params.selectedMember
    ? groups.filter(group => group.entityType === params.selectedMember?.type && group.entityId === params.selectedMember?.id)
    : groups;
  const viewGroups = memberGroups.filter(group =>
    params.viewType === "DOCUMENTOS" ? group.kind === "DOCUMENTO" : group.kind === "CERTIDAO"
  );
  return {
    matrixDocuments,
    viewGroups,
    sections: buildDocumentSections(viewGroups),
  };
}
