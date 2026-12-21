import type { Vinculo } from "@/features/families/types";

export type DocumentEntityType = "FAMILIA" | "PESSOA" | "IMOVEL" | "SOCIEDADE" | "ATIVO" | "CERTIDAO";

export type DocumentRow = {
  id: string; familyId: string; entityType: DocumentEntityType; entityId: string;
  category: string; status: string; currentVersion: number;
  rejectionReason: string | null; dispensationReason: string | null;
  dispensedAt: Date | string | null; validUntil: string | null;
  referenceDate?: string | null; isCertidao?: boolean;
  createdAt: Date | string; updatedAt: Date | string;
};

export type PersonLite = { id: string; fullName: string; vinculo: Vinculo | null; parentPersonId?: string | null };
export type PropertyLite = { id: string; description: string };
export type CompanyLite = { id: string; legalName: string };
export type AssetLite = { id: string; description: string };

export type DocumentGroup = {
  key: string; entityType: DocumentEntityType; entityId: string;
  title: string; subtitle: string | null; documents: DocumentRow[];
  sort: number; kind: "DOCUMENTO" | "CERTIDAO";
};

export type DocumentSectionKey =
  | "FAMILIARES" | "FAMILIARES_CERTIDOES" | "IMOVEL"
  | "SOCIEDADE" | "SOCIEDADE_CERTIDOES" | "ATIVO";

export type DocumentSection = {
  key: DocumentSectionKey; title: string; description: string; groups: DocumentGroup[];
};

export const SECTION_META: Record<DocumentSectionKey, {
  title: string; description: string; entityTypes: DocumentEntityType[]; certidoes: boolean;
}> = {
  FAMILIARES: { title: "Família (Pessoas)", description: "Documentos da família e de cada membro.", entityTypes: ["FAMILIA", "PESSOA"], certidoes: false },
  FAMILIARES_CERTIDOES: { title: "Família (Pessoas) · Certidões", description: "Certidões de cada membro (CNDs, TJ, TRF, CNAT, CNDT e protestos).", entityTypes: ["PESSOA"], certidoes: true },
  IMOVEL: { title: "Imóveis", description: "Matrícula, IPTU/ITR e demais documentos por imóvel.", entityTypes: ["IMOVEL"], certidoes: false },
  SOCIEDADE: { title: "Sociedades & Holdings", description: "Contrato social, CNPJ e demais documentos societários.", entityTypes: ["SOCIEDADE"], certidoes: false },
  SOCIEDADE_CERTIDOES: { title: "Sociedades & Holdings · Certidões", description: "Certidões de cada sociedade nacional.", entityTypes: ["SOCIEDADE"], certidoes: true },
  ATIVO: { title: "Ativos", description: "Documentos de ativos já existentes (novos ativos não exigem documentos).", entityTypes: ["ATIVO"], certidoes: false },
};
