var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// server/lib/logger.ts
function sanitize(context) {
  return Object.fromEntries(
    Object.entries(context).filter(([, value]) => value !== void 0)
  );
}
function logInfo(event, context = {}) {
  console.info(`[lucathi] ${event}`, sanitize(context));
}
function logError(event, context = {}) {
  console.error(`[lucathi] ${event}`, sanitize(context));
}
var init_logger = __esm({
  "server/lib/logger.ts"() {
    "use strict";
  }
});

// shared/domain/roles.ts
var APP_ROLES, TEAM_ROLES;
var init_roles = __esm({
  "shared/domain/roles.ts"() {
    "use strict";
    APP_ROLES = ["SOCIO", "ANALISTA", "ADMIN", "CLIENTE"];
    TEAM_ROLES = ["SOCIO", "ANALISTA"];
  }
});

// shared/validation/uf.ts
import { z as z2 } from "zod";
var UFS, ufSchema;
var init_uf = __esm({
  "shared/validation/uf.ts"() {
    "use strict";
    UFS = [
      "AC",
      "AL",
      "AP",
      "AM",
      "BA",
      "CE",
      "DF",
      "ES",
      "GO",
      "MA",
      "MT",
      "MS",
      "MG",
      "PA",
      "PB",
      "PR",
      "PE",
      "PI",
      "RJ",
      "RN",
      "RS",
      "RO",
      "RR",
      "SC",
      "SP",
      "SE",
      "TO"
    ];
    ufSchema = z2.enum(UFS);
  }
});

// drizzle/schema.ts
import {
  boolean,
  check,
  date,
  decimal,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
var ids, auditTime, updatedAtCol, civilStatusValues, maritalRegimeValues, documentStatusValues, assetCategoryValues, proposalStatusValues, leadStatusValues, vinculoValues, entityTypeValues, projectStatusValues, projectObjectiveValues, propertyKindValues, propertyUtilityValues, societaryTypeValues, taxRegimeValues, encumbranceTypeValues, certidaoScopeValues, certidaoTypeValues, certidaoStatusValues, companyJurisdictionValues, roleEnum, civilStatusEnum, maritalRegimeEnum, documentStatusEnum, assetCategoryEnum, leadStatusEnum, vinculoEnum, proposalStatusEnum, projectStatusEnum, projectObjectiveEnum, accessRoleEnum, entityTypeEnum, rightTypeEnum, propertyKindEnum, propertyUtilityEnum, encumbranceTypeEnum, societaryTypeEnum, taxRegimeEnum, ufEnum, certidaoScopeEnum, certidaoTypeEnum, certidaoStatusEnum, companyJurisdictionEnum, users, families, projects, projectObjectives, familyAccess, leads, people, documents, documentVersions, properties, propertyOwners, companies, companyStakeholders, otherAssets, certidoes, companyDetails, financialProposals, portalLinks, firstAccessLinks, lwrReports, auditLogs, fileBlobs, sessionRevocations, sessions, itcmdBrackets;
var init_schema = __esm({
  "drizzle/schema.ts"() {
    "use strict";
    init_roles();
    init_uf();
    ids = { id: varchar("id", { length: 36 }).primaryKey() };
    auditTime = timestamp("createdAt").defaultNow().notNull();
    updatedAtCol = () => timestamp("updatedAt").defaultNow().$onUpdate(() => /* @__PURE__ */ new Date()).notNull();
    civilStatusValues = [
      "SOLTEIRO",
      "DIVORCIADO",
      "VIUVO",
      "CASADO",
      "UNIAO_ESTAVEL"
    ];
    maritalRegimeValues = ["CPB", "CUB", "STB", "STOB", "NA"];
    documentStatusValues = [
      "PENDENTE",
      "RECEBIDO_EM_ANALISE",
      "VALIDADO",
      "REJEITADO",
      "VENCIDO",
      "DISPENSADO",
      "NA",
      "NAO_POSSUI"
    ];
    assetCategoryValues = [
      "ATIVOS_AGRO",
      "CONTA_CORRENTE",
      "CREDITO",
      "DINHEIRO_ESPECIE",
      "INVESTIMENTOS",
      "OUTROS",
      "SEMOVENTES",
      "VEICULO_EMBARCACAO_AERONAVE",
      // Offshore (valor em dólar, símbolo $). Ficam no fim, na mesma ordem do ALTER TYPE ADD VALUE
      // (migração 0016): a moeda do ativo é derivada da categoria, sem coluna própria.
      "CONTA_CORRENTE_OFFSHORE",
      "INVESTIMENTOS_OFFSHORE"
    ];
    proposalStatusValues = [
      "RASCUNHO",
      "ENVIADA",
      "ACEITA",
      "CONTRAPROPOSTA_RECEBIDA",
      "RECUSADA"
    ];
    leadStatusValues = ["PENDENTE", "ACEITO", "RECUSADO"];
    vinculoValues = [
      "TITULAR",
      "CONJUGE",
      "FILHO",
      "NETO",
      "BISNETO"
    ];
    entityTypeValues = [
      "FAMILIA",
      "PESSOA",
      "IMOVEL",
      "SOCIEDADE",
      "ATIVO",
      "CERTIDAO"
    ];
    projectStatusValues = [
      "ATIVO",
      "SUSPENSO",
      "CONCLUIDO",
      "CANCELADO"
    ];
    projectObjectiveValues = [
      "PROTECAO_PATRIMONIAL",
      "PLANEJAMENTO_SUCESSORIO",
      "GOVERNANCA_FAMILIAR_OU_SOCIETARIA",
      "PREVENCAO_DE_CONFLITOS_ENTRE_HERDEIROS",
      "FORMALIZACAO_DE_RELACIONAMENTOS",
      "SEGURO_DE_VIDA",
      "SEGURO_SAUDE",
      "EFICIENCIA_FISCAL",
      "REESTRUTURACAO_SOCIETARIA",
      "DIVERSIFICACAO_DE_JURISDICAO_E_MOEDA",
      "FUNDOS_DE_INVESTIMENTOS",
      "SAIDA_DEFINITIVA_DO_BRASIL",
      "REPERFILAMENTO_DE_DIVIDA",
      "FILANTROPIA"
    ];
    propertyKindValues = ["URBANO", "RURAL"];
    propertyUtilityValues = [
      "ATIVIDADE_INDUSTRIAL_COMERCIAL",
      "ATIVIDADE_RURAL",
      "INVESTIMENTO",
      "LAZER",
      "LOCACAO_ARRENDAMENTO",
      "OUTRA",
      "PENDENTE",
      "RESIDENCIAL"
    ];
    societaryTypeValues = ["LTDA", "SA", "SCP"];
    taxRegimeValues = [
      "SIMPLES_NACIONAL",
      "LUCRO_PRESUMIDO",
      "LUCRO_REAL"
    ];
    encumbranceTypeValues = [
      "PENDENTE",
      "ALIENACAO_FIDUCIARIA",
      "ARROLAMENTO",
      "HIPOTECA",
      "INCOMUNICABILIDADE_INALIENABILIDADE_IMPENHORABILIDADE",
      "NA",
      "NAO_HA",
      "OUTROS",
      "PENHORA",
      "SERVIDAO_PASSAGEM",
      "USUFRUTO"
    ];
    certidaoScopeValues = ["PESSOA", "SOCIEDADE"];
    certidaoTypeValues = [
      "CND_FEDERAL",
      "CND_ESTADUAL",
      "CND_MUNICIPAL",
      "CERTIDAO_TJ",
      "CERTIDAO_TRF",
      "CNAT",
      "CNDT",
      "CERTIDAO_PROTESTOS"
    ];
    certidaoStatusValues = [
      "PENDENTE",
      "NEGATIVA",
      "POSITIVA_COM_EFEITOS_DE_NEGATIVA",
      "SOMENTE_FISICA",
      "POSITIVA"
    ];
    companyJurisdictionValues = [
      "BVI",
      "BAHAMAS",
      "DELAWARE",
      "ILHAS_MARSHALL",
      "CAYMAN",
      "UK",
      "PANAMA"
    ];
    roleEnum = pgEnum("role", APP_ROLES);
    civilStatusEnum = pgEnum("civilStatus", civilStatusValues);
    maritalRegimeEnum = pgEnum("maritalRegime", maritalRegimeValues);
    documentStatusEnum = pgEnum(
      "documentStatus",
      documentStatusValues
    );
    assetCategoryEnum = pgEnum("assetCategory", assetCategoryValues);
    leadStatusEnum = pgEnum("leadStatus", leadStatusValues);
    vinculoEnum = pgEnum("vinculo", vinculoValues);
    proposalStatusEnum = pgEnum(
      "proposalStatus",
      proposalStatusValues
    );
    projectStatusEnum = pgEnum("projectStatus", projectStatusValues);
    projectObjectiveEnum = pgEnum(
      "projectObjective",
      projectObjectiveValues
    );
    accessRoleEnum = pgEnum("accessRole", ["RESPONSAVEL", "CLIENTE"]);
    entityTypeEnum = pgEnum("entityType", entityTypeValues);
    rightTypeEnum = pgEnum("rightType", [
      "PROPRIEDADE",
      "USUFRUTO",
      "NUA_PROPRIEDADE"
    ]);
    propertyKindEnum = pgEnum("propertyKind", propertyKindValues);
    propertyUtilityEnum = pgEnum(
      "propertyUtility",
      propertyUtilityValues
    );
    encumbranceTypeEnum = pgEnum(
      "propertyEncumbranceType",
      encumbranceTypeValues
    );
    societaryTypeEnum = pgEnum("societaryType", societaryTypeValues);
    taxRegimeEnum = pgEnum("taxRegime", taxRegimeValues);
    ufEnum = pgEnum("uf", UFS);
    certidaoScopeEnum = pgEnum("certidaoScope", certidaoScopeValues);
    certidaoTypeEnum = pgEnum("certidaoType", certidaoTypeValues);
    certidaoStatusEnum = pgEnum(
      "certidaoStatus",
      certidaoStatusValues
    );
    companyJurisdictionEnum = pgEnum(
      "companyJurisdiction",
      companyJurisdictionValues
    );
    users = pgTable("users", {
      id: serial("id").primaryKey(),
      name: text("name"),
      email: varchar("email", { length: 320 }).notNull().unique(),
      passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
      role: roleEnum("role").default("CLIENTE").notNull(),
      createdAt: timestamp("createdAt").defaultNow().notNull(),
      updatedAt: updatedAtCol(),
      lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull()
    });
    families = pgTable("families", {
      ...ids,
      name: varchar("name", { length: 160 }).notNull(),
      notes: text("notes"),
      createdBy: varchar("createdBy", { length: 36 }).notNull(),
      createdAt: auditTime,
      updatedAt: updatedAtCol()
    });
    projects = pgTable("projects", {
      ...ids,
      familyId: varchar("familyId", { length: 36 }).notNull().unique(),
      title: varchar("title", { length: 160 }).notNull(),
      status: projectStatusEnum("status").default("ATIVO").notNull(),
      createdAt: auditTime,
      updatedAt: updatedAtCol()
    });
    projectObjectives = pgTable(
      "projectObjectives",
      {
        ...ids,
        projectId: varchar("projectId", { length: 36 }).notNull(),
        objective: projectObjectiveEnum("objective").notNull(),
        createdAt: auditTime
      },
      (table) => [
        uniqueIndex("project_objective_unique").on(
          table.projectId,
          table.objective
        )
      ]
    );
    familyAccess = pgTable(
      "familyAccess",
      {
        ...ids,
        familyId: varchar("familyId", { length: 36 }).notNull(),
        userId: integer("userId").notNull(),
        accessRole: accessRoleEnum("accessRole").default("CLIENTE").notNull(),
        createdAt: auditTime
      },
      (table) => [
        uniqueIndex("family_access_unique").on(table.familyId, table.userId),
        index("family_access_user_idx").on(table.userId)
      ]
    );
    leads = pgTable("leads", {
      ...ids,
      fullName: varchar("fullName", { length: 160 }).notNull(),
      taxId: varchar("taxId", { length: 20 }).notNull(),
      email: varchar("email", { length: 320 }).notNull(),
      birthDate: date("birthDate").notNull(),
      fileName: varchar("fileName", { length: 255 }).notNull(),
      mimeType: varchar("mimeType", { length: 100 }).notNull(),
      storageKey: varchar("storageKey", { length: 500 }).notNull(),
      status: leadStatusEnum("status").default("PENDENTE").notNull(),
      reviewedBy: integer("reviewedBy"),
      reviewNote: text("reviewNote"),
      familyId: varchar("familyId", { length: 36 }),
      createdAt: auditTime,
      updatedAt: updatedAtCol()
    });
    people = pgTable(
      "people",
      {
        ...ids,
        familyId: varchar("familyId", { length: 36 }).notNull(),
        fullName: varchar("fullName", { length: 160 }).notNull(),
        email: varchar("email", { length: 320 }),
        taxId: varchar("taxId", { length: 20 }),
        birthDate: date("birthDate"),
        civilStatus: civilStatusEnum("civilStatus").notNull(),
        maritalRegime: maritalRegimeEnum("maritalRegime").notNull(),
        exSpouseNote: text("exSpouseNote"),
        // Vínculo com a família: TITULAR/CONJUGE (do titular)/FILHO/NETO/BISNETO.
        // Nullable só para backfill de registros antigos; o form exige em novo cadastro.
        vinculo: vinculoEnum("vinculo"),
        // Pai/mãe na árvore: obrigatório para NETO (pessoa FILHO) e BISNETO (pessoa NETO).
        parentPersonId: varchar("parentPersonId", { length: 36 }),
        // Nome do cônjuge quando FILHO/NETO/BISNETO casado ou em união estável
        // (agregado representado na linha, sem pessoa própria).
        spouseName: varchar("spouseName", { length: 160 }),
        // CPF do cônjuge de FILHO/NETO/BISNETO — opcional, sem criar Person separada.
        spouseCpf: varchar("spouseCpf", { length: 20 }),
        // Fase 3: marca a pessoa titular/responsável da família — usada para
        // nomear a pasta de storage local (CPF do titular). Só uma pessoa por
        // família pode ser true — garantido pelo unique index parcial
        // people_primary_unique (WHERE "isPrimaryContact" = true).
        isPrimaryContact: boolean("isPrimaryContact").default(false).notNull(),
        phone: varchar("phone", { length: 20 }),
        cep: varchar("cep", { length: 8 }),
        street: varchar("street", { length: 160 }),
        number: varchar("number", { length: 20 }),
        complement: varchar("complement", { length: 80 }),
        district: varchar("district", { length: 80 }),
        city: varchar("city", { length: 120 }),
        uf: varchar("uf", { length: 2 }),
        addressSameAsPrimary: boolean("addressSameAsPrimary").default(false).notNull(),
        isDependent: boolean("isDependent").default(false).notNull(),
        createdAt: auditTime,
        updatedAt: updatedAtCol()
      },
      (table) => [
        index("people_family_idx").on(table.familyId),
        uniqueIndex("people_primary_unique").on(table.familyId).where(sql`${table.isPrimaryContact} = true`),
        // CPF normalizado por família: um mesmo CPF não pode ser duplicado na família.
        uniqueIndex("people_family_taxid_unique").on(table.familyId, table.taxId),
        // Um único cônjuge por família.
        uniqueIndex("people_conjuge_unique").on(table.familyId).where(sql`${table.vinculo} = 'CONJUGE'`)
      ]
    );
    documents = pgTable(
      "documents",
      {
        ...ids,
        familyId: varchar("familyId", { length: 36 }).notNull(),
        entityType: entityTypeEnum("entityType").notNull(),
        entityId: varchar("entityId", { length: 36 }).notNull(),
        category: varchar("category", { length: 80 }).notNull(),
        status: documentStatusEnum("status").default("PENDENTE").notNull(),
        rejectionReason: text("rejectionReason"),
        dispensationReason: text("dispensationReason"),
        dispensationRequestedBy: varchar("dispensationRequestedBy", { length: 36 }),
        dispensationApprovedBy: varchar("dispensationApprovedBy", { length: 36 }),
        dispensedAt: timestamp("dispensedAt"),
        currentVersion: integer("currentVersion").default(0).notNull(),
        issuedAt: date("issuedAt"),
        validUntil: date("validUntil"),
        referenceDate: date("referenceDate"),
        apostilled: boolean("apostilled").default(false).notNull(),
        translated: boolean("translated").default(false).notNull(),
        createdAt: auditTime,
        updatedAt: updatedAtCol()
      },
      (table) => [index("documents_family_idx").on(table.familyId)]
    );
    documentVersions = pgTable(
      "documentVersions",
      {
        ...ids,
        documentId: varchar("documentId", { length: 36 }).notNull(),
        versionNumber: integer("versionNumber").notNull(),
        originalName: varchar("originalName", { length: 255 }).notNull(),
        mimeType: varchar("mimeType", { length: 120 }).notNull(),
        storageKey: varchar("storageKey", { length: 500 }).notNull(),
        sha256: varchar("sha256", { length: 64 }).notNull(),
        uploadedBy: varchar("uploadedBy", { length: 36 }).notNull(),
        createdAt: auditTime
      },
      (table) => [
        uniqueIndex("document_version_unique").on(
          table.documentId,
          table.versionNumber
        )
      ]
    );
    properties = pgTable(
      "properties",
      {
        ...ids,
        familyId: varchar("familyId", { length: 36 }).notNull(),
        description: varchar("description", { length: 240 }).notNull(),
        kind: propertyKindEnum("kind"),
        hasRegistration: boolean("hasRegistration").default(true).notNull(),
        registrationNumber: varchar("registrationNumber", { length: 120 }),
        alternativeDocType: varchar("alternativeDocType", { length: 80 }),
        noRegistrationReason: text("noRegistrationReason"),
        // Cartório: número de registro 1–55 (provimento) + UF e cidade do cartório.
        registryOfficeNumber: integer("registryOfficeNumber"),
        registryUf: varchar("registryUf", { length: 2 }),
        registryCity: varchar("registryCity", { length: 120 }),
        propertyCity: varchar("propertyCity", { length: 120 }).notNull(),
        uf: varchar("uf", { length: 2 }),
        cep: varchar("cep", { length: 8 }),
        notes: text("notes"),
        acquisitionDate: date("acquisitionDate"),
        irpfBalanceValue: decimal("irpfBalanceValue", { precision: 15, scale: 2 }),
        marketValue: decimal("marketValue", { precision: 15, scale: 2 }),
        venalValue: decimal("venalValue", { precision: 15, scale: 2 }),
        irGcapValue: decimal("irGcapValue", { precision: 15, scale: 2 }),
        emolumentsValue: decimal("emolumentsValue", { precision: 15, scale: 2 }),
        itbiRate: decimal("itbiRate", { precision: 5, scale: 2 }),
        hasLaudemio: boolean("hasLaudemio").default(false).notNull(),
        laudemioRate: decimal("laudemioRate", { precision: 5, scale: 2 }),
        utility: propertyUtilityEnum("utility").default("PENDENTE").notNull(),
        rentValue: decimal("rentValue", { precision: 15, scale: 2 }),
        inscricaoImobiliaria: varchar("inscricaoImobiliaria", { length: 120 }),
        ccir: varchar("ccir", { length: 40 }),
        nirf: varchar("nirf", { length: 40 }),
        encumbranceType: encumbranceTypeEnum("encumbranceType").default("PENDENTE").notNull(),
        encumbranceNote: text("encumbranceNote"),
        createdAt: auditTime,
        updatedAt: updatedAtCol()
      },
      (table) => [
        index("properties_family_idx").on(table.familyId),
        check(
          "properties_registry_office_number_ck",
          sql`${table.registryOfficeNumber} BETWEEN 1 AND 55`
        ),
        check(
          "properties_values_non_negative_ck",
          sql`${table.irpfBalanceValue} >= 0 AND ${table.marketValue} >= 0 AND ${table.venalValue} >= 0 AND ${table.irGcapValue} >= 0 AND ${table.emolumentsValue} >= 0`
        ),
        check(
          "properties_itbi_rate_ck",
          sql`${table.itbiRate} >= 0 AND ${table.itbiRate} <= 100`
        ),
        check(
          "properties_laudemio_ck",
          sql`NOT ${table.hasLaudemio} OR (${table.laudemioRate} IS NOT NULL AND ${table.laudemioRate} > 0)`
        ),
        check(
          "properties_rent_value_ck",
          sql`${table.utility} <> 'LOCACAO_ARRENDAMENTO' OR (${table.rentValue} IS NOT NULL AND ${table.rentValue} > 0)`
        )
      ]
    );
    propertyOwners = pgTable(
      "propertyOwners",
      {
        ...ids,
        propertyId: varchar("propertyId", { length: 36 }).notNull(),
        personId: varchar("personId", { length: 36 }),
        companyId: varchar("companyId", { length: 36 }),
        ownershipPercentage: decimal("ownershipPercentage", {
          precision: 5,
          scale: 2
        }).notNull(),
        rightType: rightTypeEnum("rightType").default("PROPRIEDADE").notNull(),
        createdAt: auditTime
      },
      (table) => [
        uniqueIndex("property_owner_person_unique").on(
          table.propertyId,
          table.personId
        ),
        uniqueIndex("property_owner_company_unique").on(
          table.propertyId,
          table.companyId
        ),
        // Exatamente um titulável preenchido: pessoa física OU sociedade.
        check(
          "property_owner_exactly_one_ck",
          sql`(CASE WHEN ${table.personId} IS NOT NULL THEN 1 ELSE 0 END + CASE WHEN ${table.companyId} IS NOT NULL THEN 1 ELSE 0 END) = 1`
        )
      ]
    );
    companies = pgTable(
      "companies",
      {
        ...ids,
        familyId: varchar("familyId", { length: 36 }).notNull(),
        legalName: varchar("legalName", { length: 180 }).notNull(),
        taxNumber: varchar("taxNumber", { length: 20 }),
        isOffshore: boolean("isOffshore").default(false).notNull(),
        createdAt: auditTime,
        updatedAt: updatedAtCol()
      },
      (table) => [
        index("companies_family_idx").on(table.familyId),
        uniqueIndex("companies_family_tax_number_unique").on(
          table.familyId,
          table.taxNumber
        ),
        // CNPJ obrigatório quando a sociedade NÃO é offshore.
        check(
          "companies_tax_number_ck",
          sql`${table.isOffshore} = true OR ${table.taxNumber} IS NOT NULL`
        )
      ]
    );
    companyStakeholders = pgTable(
      "companyStakeholders",
      {
        ...ids,
        companyId: varchar("companyId", { length: 36 }).notNull(),
        // Sócio membro da família (people) OU não-membro informado em externalName (com CPF opcional).
        personId: varchar("personId", { length: 36 }),
        externalName: varchar("externalName", { length: 160 }),
        externalCpf: varchar("externalCpf", { length: 14 }),
        percentage: decimal("percentage", { precision: 5, scale: 2 }).notNull(),
        createdAt: auditTime
      },
      (table) => [
        uniqueIndex("stakeholder_person_unique").on(
          table.companyId,
          table.personId
        ),
        uniqueIndex("stakeholder_external_unique").on(
          table.companyId,
          table.externalName
        )
      ]
    );
    otherAssets = pgTable(
      "otherAssets",
      {
        ...ids,
        familyId: varchar("familyId", { length: 36 }).notNull(),
        category: assetCategoryEnum("category").notNull(),
        description: varchar("description", { length: 240 }).notNull(),
        declaredValue: decimal("declaredValue", { precision: 15, scale: 2 }).notNull(),
        ownerPersonId: varchar("ownerPersonId", { length: 36 }).notNull(),
        notes: text("notes"),
        createdAt: auditTime,
        updatedAt: updatedAtCol()
      },
      (table) => [
        index("other_assets_family_idx").on(table.familyId),
        check(
          "other_assets_declared_value_ck",
          sql`${table.declaredValue} > 0`
        )
      ]
    );
    certidoes = pgTable(
      "certidoes",
      {
        ...ids,
        familyId: varchar("familyId", { length: 36 }).notNull(),
        scope: certidaoScopeEnum("scope").notNull(),
        subjectId: varchar("subjectId", { length: 36 }).notNull(),
        type: certidaoTypeEnum("type").notNull(),
        status: certidaoStatusEnum("status").default("PENDENTE").notNull(),
        validUntil: date("validUntil"),
        documentId: varchar("documentId", { length: 36 }),
        createdAt: auditTime,
        updatedAt: updatedAtCol()
      },
      (table) => [
        uniqueIndex("certidao_unique").on(table.subjectId, table.type),
        index("certidoes_family_idx").on(table.familyId)
      ]
    );
    companyDetails = pgTable(
      "companyDetails",
      {
        ...ids,
        companyId: varchar("companyId", { length: 36 }).notNull(),
        nire: varchar("nire", { length: 20 }),
        uf: ufEnum("uf"),
        sede: varchar("sede", { length: 160 }),
        cep: varchar("cep", { length: 8 }),
        street: varchar("street", { length: 160 }),
        number: varchar("number", { length: 20 }),
        complement: varchar("complement", { length: 80 }),
        district: varchar("district", { length: 80 }),
        city: varchar("city", { length: 120 }),
        societaryType: societaryTypeEnum("societaryType"),
        taxRegime: taxRegimeEnum("taxRegime"),
        corporatePurpose: text("corporatePurpose"),
        capitalSocial: decimal("capitalSocial", { precision: 15, scale: 2 }),
        shareQuantity: decimal("shareQuantity", { precision: 15, scale: 2 }),
        administrator1PersonId: varchar("administrator1PersonId", { length: 36 }),
        administrator2PersonId: varchar("administrator2PersonId", { length: 36 }),
        administrator1: varchar("administrator1", { length: 120 }),
        administrator2: varchar("administrator2", { length: 120 }),
        equity: decimal("equity", { precision: 15, scale: 2 }),
        cashAndEquivalents: decimal("cashAndEquivalents", {
          precision: 15,
          scale: 2
        }),
        inventory: decimal("inventory", { precision: 15, scale: 2 }),
        accountsReceivable: decimal("accountsReceivable", {
          precision: 15,
          scale: 2
        }),
        investments: decimal("investments", { precision: 15, scale: 2 }),
        fixedAssets: decimal("fixedAssets", { precision: 15, scale: 2 }),
        retainedEarnings: decimal("retainedEarnings", { precision: 15, scale: 2 }),
        taxLiabilities: decimal("taxLiabilities", { precision: 15, scale: 2 }),
        laborLiabilities: decimal("laborLiabilities", { precision: 15, scale: 2 }),
        financing: decimal("financing", { precision: 15, scale: 2 }),
        estimatedMarketValue: decimal("estimatedMarketValue", {
          precision: 15,
          scale: 2
        }),
        companyNumber: varchar("companyNumber", { length: 60 }),
        jurisdiction: companyJurisdictionEnum("jurisdiction"),
        residentAgent: varchar("residentAgent", { length: 120 }),
        notes: text("notes"),
        createdAt: auditTime,
        updatedAt: updatedAtCol()
      },
      (table) => [
        uniqueIndex("company_details_unique").on(table.companyId)
      ]
    );
    financialProposals = pgTable(
      "financialProposals",
      {
        ...ids,
        familyId: varchar("familyId", { length: 36 }).notNull(),
        scopeDescription: text("scopeDescription").notNull(),
        proposedValue: decimal("proposedValue", {
          precision: 15,
          scale: 2
        }).notNull(),
        status: proposalStatusEnum("status").default("RASCUNHO").notNull(),
        counterProposalValue: decimal("counterProposalValue", {
          precision: 15,
          scale: 2
        }),
        counterProposalNotes: text("counterProposalNotes"),
        clientNotes: text("clientNotes"),
        acceptedAt: timestamp("acceptedAt"),
        approvedBySocioId: varchar("approvedBySocioId", { length: 36 }),
        createdAt: auditTime,
        updatedAt: updatedAtCol()
      },
      (table) => [index("financial_proposals_family_idx").on(table.familyId)]
    );
    portalLinks = pgTable("portalLinks", {
      ...ids,
      familyId: varchar("familyId", { length: 36 }).notNull(),
      tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
      expiresAt: timestamp("expiresAt").notNull(),
      revokedAt: timestamp("revokedAt"),
      createdBy: varchar("createdBy", { length: 36 }).notNull(),
      createdAt: auditTime
    });
    firstAccessLinks = pgTable("firstAccessLinks", {
      ...ids,
      familyId: varchar("familyId", { length: 36 }).notNull(),
      personId: varchar("personId", { length: 36 }).notNull(),
      tokenHash: varchar("tokenHash", { length: 64 }).notNull().unique(),
      expiresAt: timestamp("expiresAt").notNull(),
      consumedAt: timestamp("consumedAt"),
      createdBy: varchar("createdBy", { length: 36 }).notNull(),
      createdAt: auditTime
    });
    lwrReports = pgTable("lwrReports", {
      ...ids,
      familyId: varchar("familyId", { length: 36 }).notNull(),
      version: integer("version").notNull(),
      baseDate: date("baseDate").notNull(),
      responsibleUserId: varchar("responsibleUserId", { length: 36 }).notNull(),
      proposedStructure: text("proposedStructure").notNull(),
      financialProposal: text("financialProposal").notNull(),
      canvaUrl: text("canvaUrl"),
      presentationFileKey: varchar("presentationFileKey", { length: 500 }),
      createdAt: auditTime
    });
    auditLogs = pgTable(
      "auditLogs",
      {
        ...ids,
        familyId: varchar("familyId", { length: 36 }),
        actorUserId: varchar("actorUserId", { length: 36 }),
        action: varchar("action", { length: 120 }).notNull(),
        entityType: varchar("entityType", { length: 80 }).notNull(),
        entityId: varchar("entityId", { length: 36 }).notNull(),
        metadata: text("metadata"),
        createdAt: auditTime
      },
      (table) => [index("audit_family_idx").on(table.familyId)]
    );
    fileBlobs = pgTable(
      "fileBlobs",
      {
        id: uuid("id").primaryKey().defaultRandom(),
        key: varchar("key", { length: 600 }).notNull(),
        fileName: varchar("fileName", { length: 300 }).notNull(),
        mimeType: varchar("mimeType", { length: 150 }).notNull(),
        sizeBytes: integer("sizeBytes").notNull(),
        sha256: varchar("sha256", { length: 64 }).notNull(),
        content: text("content").notNull(),
        createdAt: timestamp("createdAt").defaultNow().notNull()
      },
      (table) => [
        uniqueIndex("fileBlobs_key_key").on(table.key),
        check("fileBlobs_size_bytes_check", sql`${table.sizeBytes} > 0 AND ${table.sizeBytes} <= 5242880`)
      ]
    );
    sessionRevocations = pgTable(
      "sessionRevocations",
      {
        ...ids,
        userId: varchar("userId", { length: 36 }).notNull(),
        jti: varchar("jti", { length: 64 }).notNull(),
        revokedAt: timestamp("revokedAt").defaultNow().notNull(),
        reason: varchar("reason", { length: 120 })
      },
      (table) => [uniqueIndex("session_revocations_jti_key").on(table.jti)]
    );
    sessions = pgTable(
      "sessions",
      {
        ...ids,
        userId: integer("userId").notNull(),
        jti: varchar("jti", { length: 64 }).notNull(),
        expiresAt: timestamp("expiresAt").notNull(),
        revokedAt: timestamp("revokedAt"),
        reason: varchar("reason", { length: 120 }),
        createdAt: auditTime
      },
      (table) => [
        uniqueIndex("sessions_jti_key").on(table.jti),
        index("sessions_user_idx").on(table.userId)
      ]
    );
    itcmdBrackets = pgTable(
      "itcmdBrackets",
      {
        id: varchar("id", { length: 36 }).primaryKey(),
        uf: varchar("uf", { length: 2 }).notNull(),
        bracketOrder: integer("bracketOrder").notNull(),
        limitValue: decimal("limitValue", { precision: 15, scale: 2 }).notNull(),
        rate: decimal("rate", { precision: 6, scale: 4 }).notNull(),
        accumulatedTax: decimal("accumulatedTax", { precision: 15, scale: 2 }).default("0.00").notNull(),
        deductionValue: decimal("deductionValue", { precision: 15, scale: 2 }).default("0.00").notNull(),
        indexedUnitName: varchar("indexedUnitName", { length: 30 }),
        indexedUnitValue: decimal("indexedUnitValue", { precision: 10, scale: 4 }),
        updatedAt: timestamp("updatedAt").defaultNow().notNull()
      },
      (table) => [
        index("itcmd_brackets_uf_idx").on(table.uf)
      ]
    );
  }
});

// server/db.ts
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
function shouldUseSsl(connectionString) {
  if (process.env.PGSSLMODE === "disable") return false;
  if (process.env.PGSSLMODE === "require") return true;
  if (process.env.NODE_ENV !== "production") return false;
  return !/localhost|127\.0\.0\.1/i.test(connectionString);
}
async function getDb() {
  if (!database && process.env.DATABASE_URL) {
    try {
      const connectionString = process.env.DATABASE_URL;
      const pool = new Pool({
        connectionString,
        max: Number(process.env.PG_POOL_MAX ?? 10),
        idleTimeoutMillis: 3e4,
        connectionTimeoutMillis: 1e4,
        ssl: shouldUseSsl(connectionString) ? { rejectUnauthorized: true } : void 0
      });
      database = drizzle(pool);
    } catch {
      logError("database.connection_failed");
      database = null;
    }
  }
  return database;
}
async function createUser(user) {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indispon\xEDvel.");
  try {
    const [created] = await db.insert(users).values({ ...user, email: user.email.trim().toLowerCase() }).returning();
    return created;
  } catch (error) {
    const message = String(error);
    if (message.includes("unique") || message.includes("duplicate")) {
      throw new Error("J\xE1 existe um usu\xE1rio com este e-mail.");
    }
    logError("database.user_create_failed");
    throw new Error("N\xE3o foi poss\xEDvel criar o usu\xE1rio.");
  }
}
async function getUserByEmail(email) {
  const db = await getDb();
  if (!db) return void 0;
  try {
    const result = await db.select().from(users).where(eq(users.email, email.toLowerCase().trim())).limit(1);
    return result[0];
  } catch {
    logError("database.user_lookup_by_email_failed");
    throw new Error("N\xE3o foi poss\xEDvel carregar o usu\xE1rio.");
  }
}
async function touchLastSignedIn(id) {
  const db = await getDb();
  if (!db) return;
  try {
    await db.update(users).set({ lastSignedIn: /* @__PURE__ */ new Date() }).where(eq(users.id, id));
  } catch {
    logInfo("database.touch_last_signed_in_failed");
  }
}
var database;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    init_logger();
    init_schema();
    database = null;
  }
});

// server/features/_shared/database.ts
async function requireDatabase() {
  const db = await getDb();
  if (!db) throw new Error("Banco de dados indispon\xEDvel.");
  return db;
}
var init_database = __esm({
  "server/features/_shared/database.ts"() {
    "use strict";
    init_db();
  }
});

// server/lib/family-storage-path.ts
var family_storage_path_exports = {};
__export(family_storage_path_exports, {
  findFamilyIdByPrimaryContactCpf: () => findFamilyIdByPrimaryContactCpf,
  onlyDigits: () => onlyDigits2,
  resolveFamilyStorageFolder: () => resolveFamilyStorageFolder
});
import { and as and6, eq as eq10 } from "drizzle-orm";
function onlyDigits2(value) {
  return value.replace(/\D/g, "");
}
async function resolveFamilyStorageFolder(familyId) {
  const db = await requireDatabase();
  const [primary] = await db.select({ taxId: people.taxId }).from(people).where(and6(eq10(people.familyId, familyId), eq10(people.isPrimaryContact, true))).limit(1);
  const digits = primary?.taxId ? onlyDigits2(primary.taxId) : "";
  if (digits) return digits;
  return `familia-${familyId}`;
}
async function findFamilyIdByPrimaryContactCpf(cpf, excludeFamilyId) {
  const digits = onlyDigits2(cpf);
  if (!digits) return null;
  const db = await requireDatabase();
  const rows = await db.select({ familyId: people.familyId, taxId: people.taxId }).from(people).where(eq10(people.isPrimaryContact, true));
  for (const row of rows) {
    if (!row.taxId) continue;
    if (excludeFamilyId && row.familyId === excludeFamilyId) continue;
    if (onlyDigits2(row.taxId) === digits) return row.familyId;
  }
  return null;
}
var init_family_storage_path = __esm({
  "server/lib/family-storage-path.ts"() {
    "use strict";
    init_schema();
    init_database();
  }
});

// server/api.ts
import "dotenv/config";
import express from "express";
import { createExpressMiddleware } from "@trpc/server/adapters/express";

// server/_core/auth.ts
import crypto2 from "node:crypto";
import bcrypt from "bcryptjs";
import { parse as parseCookieHeader } from "cookie";
import { SignJWT, jwtVerify } from "jose";

// shared/_core/errors.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
};
var ForbiddenError = (msg) => new HttpError(403, msg);

// shared/const.ts
var COOKIE_NAME = "app_session_id";
var SESSION_TTL_MS = 1e3 * 60 * 60 * 8;
var UNAUTHED_ERR_MSG = "Please login (10001)";
var NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";

// shared/validation/password-policy.ts
import { z } from "zod";
var BCRYPT_ROUNDS = 12;
var MIN_PASSWORD_LENGTH = 10;
function normalizeEmail(email) {
  return email.trim().toLowerCase();
}
var emailSchema = z.string().trim().email("E-mail inv\xE1lido.").max(320, "E-mail muito longo.");
var passwordSchema = z.string().min(MIN_PASSWORD_LENGTH, `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`).max(128, "Senha muito longa.");
var loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Senha obrigat\xF3ria.").max(128, "Senha muito longa.")
});
var registerSchema = z.object({
  name: z.string().trim().min(1, "Nome \xE9 obrigat\xF3rio.").max(160, "Nome muito longo."),
  email: emailSchema,
  password: passwordSchema
});

// server/_core/auth.ts
init_db();

// server/_core/env.ts
import { z as z3 } from "zod";
var envSchema = z3.object({
  NODE_ENV: z3.string().optional(),
  JWT_SECRET: z3.string().optional(),
  DATABASE_URL: z3.string().optional(),
  STORAGE_ROOT: z3.string().optional(),
  FORGE_API_URL: z3.string().optional(),
  FORGE_API_KEY: z3.string().optional()
});
var parsed = envSchema.safeParse(process.env);
var raw = parsed.success ? parsed.data : process.env;
var isProduction = raw.NODE_ENV === "production";
function assertProductionEnv() {
  if (!isProduction) return;
  if (!raw.JWT_SECRET || raw.JWT_SECRET.length < 32) {
    throw new Error("JWT_SECRET inv\xE1lido em produ\xE7\xE3o (m\xEDnimo 32 caracteres).");
  }
  if (!raw.DATABASE_URL) {
    throw new Error("DATABASE_URL n\xE3o configurada em produ\xE7\xE3o.");
  }
}
var ENV = {
  cookieSecret: raw.JWT_SECRET ?? "",
  databaseUrl: raw.DATABASE_URL ?? "",
  isProduction,
  storageRoot: raw.STORAGE_ROOT ?? "",
  forgeApiUrl: raw.FORGE_API_URL ?? "",
  forgeApiKey: raw.FORGE_API_KEY ?? ""
};

// server/_core/session-repository.ts
init_schema();
init_db();
init_logger();
import crypto from "node:crypto";
import { and, eq as eq2, gt, isNull, ne } from "drizzle-orm";
async function createActiveSession(userId, jti, expiresAt) {
  const db = await getDb();
  if (!db) {
    logError("session.create_db_unavailable");
    throw new Error("Banco de dados indispon\xEDvel.");
  }
  try {
    await db.insert(sessions).values({
      id: crypto.randomUUID(),
      userId,
      jti,
      expiresAt
    });
  } catch (error) {
    logError("session.create_failed", { reason: String(error) });
    throw new Error("N\xE3o foi poss\xEDvel registrar a sess\xE3o.");
  }
}
async function getActiveSessionWithUser(jti, userId) {
  const db = await getDb();
  if (!db) {
    logError("session.verify_db_unavailable");
    return null;
  }
  try {
    const [row] = await db.select({
      id: users.id,
      name: users.name,
      email: users.email,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
      lastSignedIn: users.lastSignedIn
    }).from(sessions).innerJoin(users, eq2(sessions.userId, users.id)).where(
      and(
        eq2(sessions.jti, jti),
        eq2(sessions.userId, userId),
        isNull(sessions.revokedAt),
        gt(sessions.expiresAt, /* @__PURE__ */ new Date())
      )
    ).limit(1);
    return row ? { user: row, jti } : null;
  } catch (error) {
    logError("session.verify_failed", { reason: String(error) });
    return null;
  }
}
async function revokeSessionByJti(jti, reason = "LOGOUT") {
  const db = await getDb();
  if (!db) {
    logError("session.revoke_db_unavailable");
    throw new Error("Banco de dados indispon\xEDvel.");
  }
  try {
    await db.update(sessions).set({ revokedAt: /* @__PURE__ */ new Date(), reason }).where(and(eq2(sessions.jti, jti), isNull(sessions.revokedAt)));
  } catch (error) {
    logError("session.revoke_failed", { reason: String(error) });
    throw new Error("N\xE3o foi poss\xEDvel encerrar a sess\xE3o.");
  }
}
async function revokeOtherUserSessions(userId, keepJti) {
  const db = await getDb();
  if (!db) {
    logError("session.revoke_others_db_unavailable");
    throw new Error("Banco de dados indispon\xEDvel.");
  }
  try {
    await db.update(sessions).set({ revokedAt: /* @__PURE__ */ new Date(), reason: "NEW_LOGIN" }).where(
      and(
        eq2(sessions.userId, userId),
        ne(sessions.jti, keepJti),
        isNull(sessions.revokedAt)
      )
    );
  } catch (error) {
    logError("session.revoke_others_failed", { reason: String(error) });
    throw new Error("N\xE3o foi poss\xEDvel revogar sess\xF5es anteriores.");
  }
}

// server/_core/securityHeaders.ts
function buildCspDirectives() {
  const scriptSrc = ENV.isProduction ? "script-src 'self'" : "script-src 'self' 'unsafe-inline'";
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    scriptSrc,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob:",
    "connect-src 'self' https://viacep.com.br https://brasilapi.com.br"
  ].join("; ");
}
function getAllowedOrigins() {
  const raw2 = process.env.ALLOWED_ORIGINS ?? "";
  return new Set(raw2.split(",").map((origin) => origin.trim().replace(/\/+$/, "")).filter(Boolean));
}
function getRequestHost(req) {
  const host = req.headers["x-forwarded-host"] ?? req.headers.host;
  return Array.isArray(host) ? host[0] : host;
}
function isTrustedOrigin(req) {
  const raw2 = req.headers.origin ?? req.headers.referer;
  if (!raw2) return true;
  const host = getRequestHost(req);
  try {
    const parsed2 = new URL(raw2);
    if (host && parsed2.host === host) return true;
    return getAllowedOrigins().has(parsed2.origin.replace(/\/+$/, ""));
  } catch {
    return false;
  }
}
function isHttpsRequest(req) {
  if (req.protocol === "https") return true;
  const forwarded = req.headers["x-forwarded-proto"];
  if (!forwarded) return false;
  const list = Array.isArray(forwarded) ? forwarded : forwarded.split(",");
  return list.some((proto) => proto.trim().toLowerCase() === "https");
}
function applySecurityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.setHeader("Content-Security-Policy", buildCspDirectives());
  if (ENV.isProduction && isHttpsRequest(req)) {
    res.setHeader("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
  }
  next();
}
function enforceHttpsInProduction(req, res, next) {
  const host = getRequestHost(req);
  if (!ENV.isProduction || isHttpsRequest(req) || !host || host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
    next();
    return;
  }
  res.redirect(308, `https://${host}${req.originalUrl}`);
}
function restrictCors(req, res, next) {
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }
  if (!isTrustedOrigin(req)) {
    res.status(403).json({ error: "Origem n\xE3o autorizada." });
    return;
  }
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Vary", "Origin");
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  if (req.method === "OPTIONS") {
    res.status(204).end();
    return;
  }
  next();
}
function registerSecurityMiddleware(app2) {
  app2.disable("x-powered-by");
  app2.use(enforceHttpsInProduction);
  app2.use(applySecurityHeaders);
  app2.use(restrictCors);
}

// server/_core/cookies.ts
function getSessionCookieOptions(req) {
  return {
    httpOnly: true,
    path: "/",
    sameSite: "lax",
    secure: ENV.isProduction || isHttpsRequest(req)
  };
}

// server/_core/rateLimit.ts
var RateLimitError = class extends Error {
  constructor() {
    super("Muitas tentativas. Tente novamente mais tarde.");
    this.name = "RateLimitError";
  }
};
var RATE_LIMIT_MAX_KEYS = 1e4;
var CLEANUP_INTERVAL_MS = 5 * 60 * 1e3;
var entries = /* @__PURE__ */ new Map();
function cleanupExpired(now) {
  entries.forEach((entry, key) => {
    if (now > entry.resetAt) entries.delete(key);
  });
}
function evictIfNeeded(now) {
  if (entries.size < RATE_LIMIT_MAX_KEYS) return;
  cleanupExpired(now);
  while (entries.size >= RATE_LIMIT_MAX_KEYS) {
    const oldest = entries.keys().next();
    if (oldest.done) break;
    entries.delete(oldest.value);
  }
}
function checkRateLimit(key, maxAttempts = 10, windowMs = 6e4) {
  const now = Date.now();
  const entry = entries.get(key);
  if (!entry || now > entry.resetAt) {
    evictIfNeeded(now);
    entries.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  entry.count++;
  if (entry.count > maxAttempts) throw new RateLimitError();
}
function resetRateLimit(key) {
  entries.delete(key);
}
var cleanupTimer = setInterval(() => cleanupExpired(Date.now()), CLEANUP_INTERVAL_MS);
cleanupTimer.unref?.();

// server/_core/auth-routes.ts
async function issueActiveSessionCookie(req, res, userId) {
  const { token, jti, expiresAt } = await signSession(userId);
  await createActiveSession(userId, jti, expiresAt);
  await revokeOtherUserSessions(userId, jti);
  res.cookie(COOKIE_NAME, token, { ...getSessionCookieOptions(req), maxAge: SESSION_TTL_MS });
}
function respondAuthFailure(res, error, status, fallback) {
  if (error instanceof RateLimitError) {
    res.status(429).json({ error: error.message });
    return;
  }
  const message = error instanceof Error ? error.message : fallback;
  res.status(status).json({ error: message });
}
function ensureTrustedAuthOrigin(req, res) {
  if (isTrustedOrigin(req)) return true;
  res.status(403).json({ error: "Origem n\xE3o autorizada." });
  return false;
}
async function authenticateLoginRequest(req, res) {
  if (!ensureTrustedAuthOrigin(req, res)) return;
  const parsed2 = loginSchema.safeParse(req.body);
  if (!parsed2.success) {
    res.status(400).json({ error: parsed2.error.issues[0]?.message ?? "E-mail e senha s\xE3o obrigat\xF3rios." });
    return;
  }
  const email = normalizeEmail(parsed2.data.email);
  const clientIp = req.ip ?? "unknown";
  const credentialKey = `login:cred:${clientIp}:${email}`;
  const emailKey = `login:email:${email}`;
  const ipKey = `login:ip:${clientIp}`;
  try {
    checkRateLimit(credentialKey, 10);
    checkRateLimit(emailKey, 15, 15 * 6e4);
    checkRateLimit(ipKey, 30);
    const user = await loginWithPassword(email, parsed2.data.password);
    await issueActiveSessionCookie(req, res, user.id);
    resetRateLimit(credentialKey);
    resetRateLimit(emailKey);
    resetRateLimit(ipKey);
    res.json({ success: true });
  } catch (error) {
    respondAuthFailure(res, error, 401, "Falha no login.");
  }
}
async function registerAccountRequest(req, res) {
  if (!ensureTrustedAuthOrigin(req, res)) return;
  const parsed2 = registerSchema.safeParse(req.body);
  if (!parsed2.success) {
    res.status(400).json({ error: parsed2.error.issues[0]?.message ?? "Nome, e-mail e senha s\xE3o obrigat\xF3rios." });
    return;
  }
  try {
    checkRateLimit(`register:ip:${req.ip ?? "unknown"}`, 10);
    const user = await registerUser(parsed2.data);
    await issueActiveSessionCookie(req, res, user.id);
    res.json({ success: true });
  } catch (error) {
    if (error instanceof RateLimitError) {
      res.status(429).json({ error: error.message });
      return;
    }
    res.status(400).json({ error: "N\xE3o foi poss\xEDvel concluir o cadastro." });
  }
}
function registerAuthRoutes(app2) {
  app2.post("/api/auth/login", authenticateLoginRequest);
  app2.post("/auth/login", authenticateLoginRequest);
  app2.post("/api/auth/register", registerAccountRequest);
  app2.post("/auth/register", registerAccountRequest);
}

// server/_core/auth.ts
function getSessionSecret() {
  if (!ENV.cookieSecret) {
    throw new Error("JWT_SECRET n\xE3o configurado. Defina em .env.local.");
  }
  return new TextEncoder().encode(ENV.cookieSecret);
}
async function signSession(userId, expiresInMs = SESSION_TTL_MS) {
  const expiresAt = new Date(Date.now() + expiresInMs);
  const expirationSeconds = Math.floor(expiresAt.getTime() / 1e3);
  const jti = crypto2.randomUUID();
  const token = await new SignJWT({ userId, jti }).setProtectedHeader({ alg: "HS256", typ: "JWT" }).setJti(jti).setExpirationTime(expirationSeconds).sign(getSessionSecret());
  return { token, jti, expiresAt };
}
async function parseSessionToken(cookieValue) {
  if (!cookieValue) return null;
  try {
    const { payload } = await jwtVerify(cookieValue, getSessionSecret(), { algorithms: ["HS256"] });
    const { userId, jti } = payload;
    if (typeof userId !== "number" || typeof jti !== "string") return null;
    return { userId, jti };
  } catch {
    return null;
  }
}
async function registerUser(input) {
  const email = normalizeEmail(emailSchema.parse(input.email));
  const password = passwordSchema.parse(input.password);
  if (await getUserByEmail(email)) throw new Error("J\xE1 existe um usu\xE1rio com este e-mail.");
  const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
  return createUser({
    name: input.name.trim() || null,
    email,
    passwordHash,
    role: "CLIENTE",
    lastSignedIn: /* @__PURE__ */ new Date()
  });
}
async function loginWithPassword(email, password) {
  const user = await getUserByEmail(normalizeEmail(email));
  if (!user) throw new Error("E-mail ou senha inv\xE1lidos.");
  if (!await bcrypt.compare(password, user.passwordHash)) throw new Error("E-mail ou senha inv\xE1lidos.");
  await touchLastSignedIn(user.id);
  return user;
}
async function authenticateRequest(req) {
  const cookieHeader = req.headers.cookie;
  const cookies = cookieHeader ? new Map(Object.entries(parseCookieHeader(cookieHeader))) : /* @__PURE__ */ new Map();
  const payload = await parseSessionToken(cookies.get(COOKIE_NAME));
  if (!payload) throw ForbiddenError("Sess\xE3o inv\xE1lida ou ausente");
  const active = await getActiveSessionWithUser(payload.jti, payload.userId);
  if (!active) throw ForbiddenError("Sess\xE3o inv\xE1lida ou ausente");
  return active;
}

// server/_core/storageProxy.ts
import path3 from "node:path";

// server/features/access/family-access.ts
init_schema();
init_database();
import { and as and2, eq as eq3 } from "drizzle-orm";
import { TRPCError as TRPCError2 } from "@trpc/server";

// server/features/access/authorization.ts
import { TRPCError } from "@trpc/server";

// shared/domain/permissions.ts
var Permission = {
  PEOPLE_CREATE: "people.create",
  PEOPLE_UPDATE: "people.update",
  PEOPLE_REMOVE: "people.remove",
  PEOPLE_ATTACH_DOCUMENTS: "people.attachDocuments",
  PEOPLE_SET_PRIMARY_CONTACT: "people.setPrimaryContact",
  PROPERTY_CREATE: "property.create",
  PROPERTY_UPDATE: "property.update",
  PROPERTY_REMOVE: "property.remove",
  PROPERTY_ADD_OWNER: "property.addOwner",
  PROPERTY_UPDATE_OWNER: "property.updateOwner",
  PROPERTY_REMOVE_OWNER: "property.removeOwner",
  DOCUMENT_CREATE: "document.create",
  DOCUMENT_GENERATE_REQUIREMENTS: "document.generateRequirements",
  DOCUMENT_UPLOAD_VERSION: "document.uploadVersion",
  DOCUMENT_UPLOAD_BALANCE: "document.uploadBalance",
  DOCUMENT_REVIEW: "document.review",
  DOCUMENT_DISPENSE: "document.dispense",
  COMPANY_CREATE: "company.create",
  COMPANY_REMOVE: "company.remove",
  COMPANY_ADD_STAKEHOLDER: "company.addStakeholder",
  COMPANY_UPDATE_STAKEHOLDER: "company.updateStakeholder",
  COMPANY_REMOVE_STAKEHOLDER: "company.removeStakeholder",
  COMPANY_UPSERT_DETAILS: "company.upsertDetails",
  ASSET_CREATE: "asset.create",
  ASSET_UPDATE: "asset.update",
  ASSET_REMOVE: "asset.remove",
  CERTIDAO_GENERATE: "certidao.generate",
  CERTIDAO_UPDATE_STATUS: "certidao.updateStatus",
  PROPOSAL_CREATE: "proposal.create",
  PROPOSAL_UPDATE: "proposal.update",
  PROPOSAL_REMOVE: "proposal.remove",
  PROPOSAL_REVIEW_COUNTER: "proposal.reviewCounter",
  PORTAL_CREATE_LINK: "portal.createLink",
  PORTAL_LIST_LINKS: "portal.listLinks",
  PORTAL_REVOKE_LINK: "portal.revokeLink",
  FAMILY_CREATE: "family.create",
  FAMILY_UPDATE_STATUS: "family.updateStatus",
  FAMILY_GRANT_CLIENT_ACCESS: "family.grantClientAccess",
  FAMILY_GENERATE_FIRST_ACCESS_LINK: "family.generateFirstAccessLink",
  FAMILY_GENERATE_PASSWORD_RESET_LINK: "family.generatePasswordResetLink",
  FAMILY_GET_DASHBOARD: "family.getDashboard",
  FAMILY_LIST_STORAGE: "family.listStorage",
  AUDIT_LIST_BY_FAMILY: "audit.listByFamily",
  LEAD_LIST: "lead.list",
  LEAD_ACCEPT: "lead.accept",
  LEAD_REJECT: "lead.reject",
  USER_LIST: "user.list",
  USER_CHANGE_ROLE: "user.changeRole",
  LWR_CREATE: "lwr.create"
};
var ANALISTA_PERMISSIONS = [
  Permission.PEOPLE_CREATE,
  Permission.PEOPLE_UPDATE,
  Permission.PEOPLE_REMOVE,
  Permission.PEOPLE_ATTACH_DOCUMENTS,
  Permission.PEOPLE_SET_PRIMARY_CONTACT,
  Permission.PROPERTY_CREATE,
  Permission.PROPERTY_UPDATE,
  Permission.PROPERTY_REMOVE,
  Permission.PROPERTY_ADD_OWNER,
  Permission.PROPERTY_UPDATE_OWNER,
  Permission.PROPERTY_REMOVE_OWNER,
  Permission.DOCUMENT_CREATE,
  Permission.DOCUMENT_GENERATE_REQUIREMENTS,
  Permission.DOCUMENT_UPLOAD_VERSION,
  Permission.DOCUMENT_UPLOAD_BALANCE,
  Permission.COMPANY_CREATE,
  Permission.COMPANY_REMOVE,
  Permission.COMPANY_ADD_STAKEHOLDER,
  Permission.COMPANY_UPDATE_STAKEHOLDER,
  Permission.COMPANY_REMOVE_STAKEHOLDER,
  Permission.COMPANY_UPSERT_DETAILS,
  Permission.ASSET_CREATE,
  Permission.ASSET_UPDATE,
  Permission.ASSET_REMOVE,
  Permission.CERTIDAO_GENERATE,
  Permission.PROPOSAL_CREATE,
  Permission.PROPOSAL_UPDATE,
  Permission.PROPOSAL_REMOVE,
  Permission.LWR_CREATE
];
var PERMISSION_MATRIX = {
  SOCIO: Object.values(Permission),
  ANALISTA: ANALISTA_PERMISSIONS,
  ADMIN: [Permission.AUDIT_LIST_BY_FAMILY],
  CLIENTE: []
};
function hasPermission(role, permission) {
  return PERMISSION_MATRIX[role].includes(permission);
}

// server/features/access/authorization.ts
function requireUser(ctx) {
  if (!ctx.user) {
    throw new TRPCError({ code: "UNAUTHORIZED", message: "Autentica\xE7\xE3o necess\xE1ria." });
  }
  return ctx.user;
}
function requireRole(ctx, allowed) {
  const user = requireUser(ctx);
  if (!allowed.includes(user.role)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Permiss\xE3o insuficiente." });
  }
  return user;
}
function requirePermission(ctx, permission) {
  const user = requireUser(ctx);
  if (!hasPermission(user.role, permission)) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Permiss\xE3o insuficiente." });
  }
  return user;
}

// server/features/access/family-access.ts
async function userHasFamilyAccess(user, familyId) {
  if (user.role !== "CLIENTE") return true;
  const db = await requireDatabase();
  const records = await db.select({ id: familyAccess.id }).from(familyAccess).where(and2(eq3(familyAccess.familyId, familyId), eq3(familyAccess.userId, user.id))).limit(1);
  return Boolean(records[0]);
}
async function assertFamilyAccess(ctx, familyId) {
  const user = requireUser(ctx);
  const allowed = await userHasFamilyAccess(user, familyId);
  if (!allowed) throw new TRPCError2({ code: "FORBIDDEN", message: "Acesso \xE0 fam\xEDlia n\xE3o autorizado." });
  return user;
}

// server/features/documents/document-repository.ts
init_schema();
init_database();
import { and as and3, desc, eq as eq4 } from "drizzle-orm";

// server/features/_shared/ids.ts
import { nanoid } from "nanoid";
function createId() {
  return nanoid();
}

// server/features/documents/document-repository.ts
async function findOrCreateDocumentRecord(input) {
  const db = await requireDatabase();
  const existing = await db.select({ id: documents.id }).from(documents).where(
    and3(
      eq4(documents.familyId, input.familyId),
      eq4(documents.entityType, input.entityType),
      eq4(documents.entityId, input.entityId),
      eq4(documents.category, input.category)
    )
  ).limit(1);
  if (existing[0]) return existing[0].id;
  const id = createId();
  await db.insert(documents).values({
    id,
    familyId: input.familyId,
    entityType: input.entityType,
    entityId: input.entityId,
    category: input.category,
    referenceDate: input.referenceDate || null,
    status: "PENDENTE",
    currentVersion: 0,
    createdAt: /* @__PURE__ */ new Date(),
    updatedAt: /* @__PURE__ */ new Date()
  });
  return id;
}
async function setDocumentReferenceDate(documentId, referenceDate) {
  const db = await requireDatabase();
  await db.update(documents).set({ referenceDate, updatedAt: /* @__PURE__ */ new Date() }).where(eq4(documents.id, documentId));
}
async function getDocumentRecord(documentId) {
  const db = await requireDatabase();
  const result = await db.select().from(documents).where(eq4(documents.id, documentId)).limit(1);
  return result[0] ?? null;
}
async function listDocumentRecords(familyId) {
  const db = await requireDatabase();
  return db.select().from(documents).where(eq4(documents.familyId, familyId)).orderBy(desc(documents.updatedAt));
}
async function listVersions(documentId) {
  const db = await requireDatabase();
  return db.select().from(documentVersions).where(eq4(documentVersions.documentId, documentId)).orderBy(desc(documentVersions.versionNumber));
}
async function getDocumentVersionByStorageKey(storageKey) {
  const db = await requireDatabase();
  const [row] = await db.select({ familyId: documents.familyId, documentId: documents.id }).from(documentVersions).innerJoin(documents, eq4(documentVersions.documentId, documents.id)).where(eq4(documentVersions.storageKey, storageKey)).limit(1);
  return row ?? null;
}

// server/features/leads/lead-repository.ts
init_schema();
import { desc as desc2, eq as eq8, sql as sql4 } from "drizzle-orm";

// shared/validation/storage-limits.ts
var MAX_STORAGE_BYTES = 5 * 1024 * 1024;
function assertStorageSize(bytes) {
  if (!bytes.length || bytes.length > MAX_STORAGE_BYTES) {
    throw new Error("Arquivo inv\xE1lido ou maior que 5 MB.");
  }
}

// server/storage.ts
init_schema();
import { eq as eq5, sql as sql3 } from "drizzle-orm";
import { createHash } from "node:crypto";
import * as fs from "node:fs";
import * as path2 from "node:path";

// server/storage-backend.ts
import { sql as sql2 } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import * as path from "node:path";
init_db();
init_logger();
function getStoragePath(relKey) {
  const root = ENV.storageRoot || path.resolve(process.cwd(), "storage");
  return path.resolve(root, relKey);
}
var cachedDb = null;
var fileBlobsTableEnsured = false;
async function ensureFileBlobsTable(db) {
  if (fileBlobsTableEnsured) return;
  try {
    await db.execute(sql2`
      CREATE TABLE IF NOT EXISTS "fileBlobs" (
        "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
        "key" varchar(600) NOT NULL UNIQUE,
        "fileName" varchar(300) NOT NULL,
        "mimeType" varchar(150) NOT NULL,
        "sizeBytes" integer NOT NULL,
        "sha256" varchar(64) NOT NULL,
        "content" text NOT NULL,
        "createdAt" timestamp DEFAULT now() NOT NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "fileBlobs_key_key" ON "fileBlobs" USING btree ("key");
    `);
    fileBlobsTableEnsured = true;
  } catch (error) {
    console.warn("[storage] ensureFileBlobsTable error:", error);
  }
}
async function getStorageDb() {
  if (!cachedDb) {
    try {
      cachedDb = await getDb();
    } catch {
      logError("database.connection_failed");
      cachedDb = null;
    }
  }
  return cachedDb;
}
function assertSafeRelativeKey(relKey) {
  const segments = relKey.split(/[/\\]/);
  if (segments.some((seg) => seg === ".." || seg === ".")) {
    throw new Error("Caminho de storage inv\xE1lido.");
  }
  const normalized = segments.filter((seg) => seg.length > 0).join("/");
  if (!normalized) throw new Error("Caminho de storage inv\xE1lido.");
  return normalized;
}
function appendHashSuffix(relKey) {
  const hash = randomUUID().replace(/-/g, "").slice(0, 8);
  const lastDot = relKey.lastIndexOf(".");
  if (lastDot === -1) return `${relKey}_${hash}`;
  return `${relKey.slice(0, lastDot)}_${hash}${relKey.slice(lastDot)}`;
}
function toStorageUrl(key) {
  return `/api/local-storage/${key.split(path.sep).join("/")}`;
}

// server/storage.ts
async function storagePut(relKey, payload, contentType = "application/octet-stream") {
  const key = appendHashSuffix(assertSafeRelativeKey(relKey));
  const buffer = typeof payload === "string" ? Buffer.from(payload, "utf-8") : Buffer.from(payload);
  assertStorageSize(buffer);
  const sha256 = createHash("sha256").update(buffer).digest("hex");
  if (process.env.NODE_ENV !== "production") {
    const fullPath = getStoragePath(key);
    fs.mkdirSync(path2.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, buffer);
    return { key, url: toStorageUrl(key) };
  }
  const db = await getStorageDb();
  if (!db) throw new Error("Banco de dados indispon\xEDvel para armazenamento.");
  await ensureFileBlobsTable(db);
  const fileName = relKey.split("/").pop() ?? "arquivo";
  const content = buffer.toString("base64");
  await db.insert(fileBlobs).values({ key, fileName, mimeType: contentType, sizeBytes: buffer.length, sha256, content }).onConflictDoUpdate({ target: fileBlobs.key, set: { fileName, mimeType: contentType, sizeBytes: buffer.length, sha256, content } });
  return { key, url: toStorageUrl(key) };
}
async function storageGetSignedUrl(relKey) {
  return toStorageUrl(assertSafeRelativeKey(relKey));
}
async function readStoredFile(relKey) {
  const key = assertSafeRelativeKey(relKey);
  if (process.env.NODE_ENV !== "production") {
    const fullPath = getStoragePath(key);
    if (!fs.existsSync(fullPath)) throw new Error("Arquivo n\xE3o encontrado no storage local.");
    return fs.readFileSync(fullPath);
  }
  const db = await getStorageDb();
  if (!db) throw new Error("Banco de dados indispon\xEDvel.");
  const [row] = await db.select({ content: fileBlobs.content }).from(fileBlobs).where(eq5(fileBlobs.key, key));
  if (!row || !row.content) throw new Error("Arquivo n\xE3o encontrado no storage.");
  return Buffer.from(row.content, "base64");
}
async function storedFileExists(relKey) {
  const key = assertSafeRelativeKey(relKey);
  if (process.env.NODE_ENV !== "production") return fs.existsSync(getStoragePath(key));
  const db = await getStorageDb();
  if (!db) return false;
  const [count4] = await db.select({ count: db.$count(fileBlobs) }).from(fileBlobs).where(eq5(fileBlobs.key, key));
  return (count4?.count ?? 0) > 0;
}
async function moveFolder(oldRelKey, newRelKey) {
  const oldPrefix = `${assertSafeRelativeKey(oldRelKey)}/`;
  const newPrefix = `${assertSafeRelativeKey(newRelKey)}/`;
  if (process.env.NODE_ENV !== "production") {
    const oldPath = getStoragePath(assertSafeRelativeKey(oldRelKey));
    const newPath = getStoragePath(assertSafeRelativeKey(newRelKey));
    if (!fs.existsSync(oldPath)) return { moved: false };
    fs.mkdirSync(path2.dirname(newPath), { recursive: true });
    fs.renameSync(oldPath, newPath);
    return { moved: true };
  }
  const db = await getStorageDb();
  if (!db) return { moved: false };
  const keys = await db.select({ key: fileBlobs.key }).from(fileBlobs).where(sql3`${fileBlobs.key} LIKE ${oldPrefix}%`);
  if (keys.length === 0) return { moved: false };
  await db.transaction(async (tx) => {
    for (const { key } of keys) {
      await tx.update(fileBlobs).set({ key: `${newPrefix}${key.replace(oldPrefix, "")}` }).where(eq5(fileBlobs.key, key));
    }
  });
  return { moved: true };
}

// server/features/leads/lead-repository.ts
init_database();

// server/features/documents/document-mime.ts
var ALLOWED_MIME_TYPES = /* @__PURE__ */ new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
]);
var EXT_MIME_MAP = {
  pdf: "application/pdf",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
};
var PNG_SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
var ZIP_MAGIC_THIRD_BYTES = /* @__PURE__ */ new Set([3, 5, 7]);
var MAGIC_VALIDATORS = {
  "application/pdf": (bytes) => bytes.subarray(0, 5).toString("ascii") === "%PDF-",
  "image/jpeg": (bytes) => bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255,
  "image/png": (bytes) => bytes.length >= 8 && bytes.subarray(0, 8).equals(PNG_SIGNATURE),
  "image/webp": (bytes) => bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": (bytes) => bytes[0] === 80 && bytes[1] === 75 && ZIP_MAGIC_THIRD_BYTES.has(bytes[2] ?? 0)
};
function resolveMimeType(fileName, mimeType) {
  if (ALLOWED_MIME_TYPES.has(mimeType)) return mimeType;
  if (!mimeType || mimeType === "application/octet-stream") {
    const ext = fileName.toLowerCase().split(".").pop() ?? "";
    return EXT_MIME_MAP[ext] ?? mimeType;
  }
  return mimeType;
}
function matchesMimeMagicBytes(bytes, mimeType) {
  if (bytes.length < 4) return false;
  const validator = MAGIC_VALIDATORS[mimeType];
  return validator ? validator(bytes) : false;
}

// server/features/leads/lead-types.ts
import { z as z6 } from "zod";

// server/features/families/family-types.ts
init_schema();
import { z as z4 } from "zod";
var civilStatusSchema = z4.enum([
  "SOLTEIRO",
  "DIVORCIADO",
  "VIUVO",
  "CASADO",
  "UNIAO_ESTAVEL"
]);
var maritalRegimeSchema = z4.enum(["CPB", "CUB", "STB", "STOB", "NA"]);
var projectObjectiveSchema = z4.enum(projectObjectiveValues);
var familyInputSchema = z4.object({
  name: z4.string().trim().min(3, "O nome do projeto precisa de ao menos 3 caracteres.").max(160),
  notes: z4.string().max(2e3).optional(),
  objectives: z4.array(projectObjectiveSchema).min(1, "Selecione ao menos um objetivo para o projeto.")
});

// shared/validation/digitos.ts
function onlyDigits(value) {
  return value.replace(/\D/g, "");
}

// shared/validation/cpf.ts
function normalizarCpf(value) {
  return onlyDigits(value);
}
function isCpfValido(value) {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  let soma = 0;
  for (let index2 = 0; index2 < 9; index2 += 1) soma += Number(cpf[index2]) * (10 - index2);
  let resto = soma * 10 % 11;
  if (resto === 10) resto = 0;
  if (resto !== Number(cpf[9])) return false;
  soma = 0;
  for (let index2 = 0; index2 < 10; index2 += 1) soma += Number(cpf[index2]) * (11 - index2);
  resto = soma * 10 % 11;
  if (resto === 10) resto = 0;
  return resto === Number(cpf[10]);
}

// shared/validation/cnpj.ts
var PESOS_DV1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
var PESOS_DV2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
function digitoVerificador(base, pesos) {
  const soma = base.split("").reduce((acc, digito, index2) => acc + Number(digito) * (pesos[index2] ?? 0), 0);
  const resto = soma % 11;
  return resto < 2 ? 0 : 11 - resto;
}
function isCnpjValido(value) {
  const cnpj = onlyDigits(value);
  if (cnpj.length !== 14) return false;
  if (/^(\d)\1{13}$/.test(cnpj)) return false;
  const base = cnpj.slice(0, 12);
  const dv1 = digitoVerificador(base, PESOS_DV1);
  if (dv1 !== Number(cnpj[12])) return false;
  const dv2 = digitoVerificador(`${base}${dv1}`, PESOS_DV2);
  return dv2 === Number(cnpj[13]);
}

// shared/validation/index.ts
init_uf();

// shared/validation/telefone.ts
var DDDS_VALIDOS = [
  11,
  12,
  13,
  14,
  15,
  16,
  17,
  18,
  19,
  21,
  22,
  24,
  27,
  28,
  31,
  32,
  33,
  34,
  35,
  37,
  38,
  41,
  42,
  43,
  44,
  45,
  46,
  47,
  48,
  49,
  51,
  53,
  54,
  55,
  61,
  62,
  63,
  64,
  65,
  66,
  67,
  68,
  69,
  71,
  73,
  74,
  75,
  77,
  79,
  81,
  82,
  83,
  84,
  85,
  86,
  87,
  88,
  89,
  91,
  92,
  93,
  94,
  95,
  96,
  97,
  98,
  99
];
function normalizarTelefone(value) {
  return onlyDigits(value);
}
function isTelefoneValido(value) {
  let tel = onlyDigits(value);
  if (tel.length === 12 && tel.startsWith("55")) tel = tel.slice(2);
  if (tel.length === 13 && tel.startsWith("55")) tel = tel.slice(2);
  if (tel.length !== 10 && tel.length !== 11) return false;
  if (!DDDS_VALIDOS.includes(Number(tel.slice(0, 2)))) {
    return false;
  }
  if (tel.length === 11 && tel[2] !== "9") return false;
  return true;
}

// shared/validation/datas.ts
var FUSO_PADRAO = "America/Sao_Paulo";
var IDADE_MAXIMA_ANOS = 120;
var RE_DATA_ISO = /^\d{4}-\d{2}-\d{2}$/;
function isDataIsoValida(value) {
  if (!RE_DATA_ISO.test(value)) return false;
  const [ano, mes, dia] = value.split("-").map(Number);
  const parsedDate = new Date(Date.UTC(ano, mes - 1, dia));
  return parsedDate.getUTCFullYear() === ano && parsedDate.getUTCMonth() === mes - 1 && parsedDate.getUTCDate() === dia;
}
function hoje() {
  return (/* @__PURE__ */ new Date()).toLocaleDateString("en-CA", { timeZone: FUSO_PADRAO });
}
function idadeEmAnosCompletos(nascimento, ref = hoje()) {
  if (!isDataIsoValida(nascimento) || !isDataIsoValida(ref)) return NaN;
  const [anoNasc, mesNasc, diaNasc] = nascimento.split("-").map(Number);
  const [anoRef, mesRef, diaRef] = ref.split("-").map(Number);
  let anos = anoRef - anoNasc;
  if (mesRef < mesNasc || mesRef === mesNasc && diaRef < diaNasc) anos -= 1;
  return anos;
}
function formatDateOnlyBR(value) {
  if (!value) return "";
  const [yyyy, mm, dd] = value.slice(0, 10).split("-");
  if (!yyyy || !mm || !dd) return value;
  return `${dd}/${mm}/${yyyy}`;
}
function isNascimentoValido(value, ref = hoje()) {
  if (!isDataIsoValida(value) || value > ref) return false;
  const anos = idadeEmAnosCompletos(value, ref);
  return anos >= 0 && anos <= IDADE_MAXIMA_ANOS;
}

// shared/validation/datas-schema.ts
import { z as z5 } from "zod";
function isoDateSchema(message = "Data inv\xE1lida (use AAAA-MM-DD).") {
  return z5.string().refine((value) => isDataIsoValida(value), { message });
}

// shared/validation/dinheiro.ts
var MAX_DINHEIRO = 999999999999999e-2;
function round2(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

// server/features/leads/lead-types.ts
var ALLOWED_LEAD_MIME_TYPES = /* @__PURE__ */ new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp"
]);
var leadCreateSchema = z6.object({
  familyId: z6.string().optional(),
  fullName: z6.string().min(3, "Informe o nome completo (m\xEDnimo 3 caracteres).").max(160),
  taxId: z6.string().transform((value) => normalizarCpf(value)).refine((value) => isCpfValido(value), "CPF inv\xE1lido."),
  email: z6.string().email("E-mail inv\xE1lido."),
  birthDate: isoDateSchema("Data de nascimento inv\xE1lida (use AAAA-MM-DD)."),
  fileName: z6.string().min(1, "Informe o nome do arquivo.").max(255),
  mimeType: z6.string().min(1, "Informe o tipo do arquivo."),
  base64Data: z6.string().min(1, "Conte\xFAdo do arquivo ausente.")
});
var leadAcceptSchema = z6.object({
  leadId: z6.string().min(1),
  familyName: z6.string().min(3).max(160),
  civilStatus: civilStatusSchema,
  maritalRegime: maritalRegimeSchema
});
var leadRejectSchema = z6.object({
  leadId: z6.string().min(1),
  reviewNote: z6.string().max(1e3).optional()
});

// server/features/leads/lead-review-repository.ts
init_schema();
import { and as and4, eq as eq7 } from "drizzle-orm";
init_database();

// server/features/certidoes/certidao-repository.ts
init_schema();
init_database();
import { asc, eq as eq6, inArray } from "drizzle-orm";

// server/features/certidoes/certidao-types.ts
init_schema();
import { z as z7 } from "zod";
var certidaoStatusSchema = z7.enum(certidaoStatusValues);
var certidaoUpdateSchema = z7.object({
  certidaoId: z7.string().min(1),
  status: certidaoStatusSchema.optional(),
  validUntil: isoDateSchema("Data de validade inv\xE1lida (use AAAA-MM-DD).").optional()
});
var CERTIDAO_TYPE_LABELS = {
  CND_FEDERAL: "CND Federal",
  CND_ESTADUAL: "CND Estadual",
  CND_MUNICIPAL: "CND Municipal",
  CERTIDAO_TJ: "Certid\xE3o TJ",
  CERTIDAO_TRF: "Certid\xE3o TRF",
  CNAT: "CNAT",
  CNDT: "CNDT",
  CERTIDAO_PROTESTOS: "Certid\xE3o de Protestos"
};

// server/features/certidoes/certidao-repository.ts
async function ensureCertidoesForSubject(input) {
  const db = await requireDatabase();
  const existing = await db.select({ type: certidoes.type }).from(certidoes).where(eq6(certidoes.subjectId, input.subjectId));
  const known = new Set(existing.map((row) => row.type));
  const missing = certidaoTypeValues.filter((type) => !known.has(type));
  if (!missing.length) return 0;
  await db.transaction(async (tx) => {
    for (const type of missing) {
      const certidaoId = createId();
      const inserted = await tx.insert(certidoes).values({
        id: certidaoId,
        familyId: input.familyId,
        scope: input.scope,
        subjectId: input.subjectId,
        type,
        status: "PENDENTE",
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }).onConflictDoNothing().returning({ id: certidoes.id });
      if (!inserted[0]) continue;
      const documentId = createId();
      await tx.insert(documents).values({
        id: documentId,
        familyId: input.familyId,
        entityType: "CERTIDAO",
        entityId: certidaoId,
        category: CERTIDAO_TYPE_LABELS[type],
        status: "PENDENTE",
        currentVersion: 0,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      });
      await tx.update(certidoes).set({ documentId }).where(eq6(certidoes.id, certidaoId));
    }
  });
  return missing.length;
}
async function ensureFamilyCertidoes(familyId) {
  const db = await requireDatabase();
  const [peopleRows, companyRows] = await Promise.all([
    db.select({ id: people.id }).from(people).where(eq6(people.familyId, familyId)),
    db.select({ id: companies.id, isOffshore: companies.isOffshore }).from(companies).where(eq6(companies.familyId, familyId))
  ]);
  let created = 0;
  for (const person of peopleRows) {
    created += await ensureCertidoesForSubject({ familyId, scope: "PESSOA", subjectId: person.id });
  }
  for (const company of companyRows) {
    if (company.isOffshore) continue;
    created += await ensureCertidoesForSubject({ familyId, scope: "SOCIEDADE", subjectId: company.id });
  }
  return created;
}
async function getCertidaoRecord(certidaoId) {
  const db = await requireDatabase();
  const [result] = await db.select().from(certidoes).where(eq6(certidoes.id, certidaoId)).limit(1);
  return result ?? null;
}
async function listCertidaoRecords(familyId) {
  const db = await requireDatabase();
  const rows = await db.select().from(certidoes).where(eq6(certidoes.familyId, familyId)).orderBy(asc(certidoes.scope), asc(certidoes.type));
  if (!rows.length) return [];
  const [peopleRows, companyRows] = await Promise.all([
    db.select({ id: people.id, name: people.fullName }).from(people).where(eq6(people.familyId, familyId)),
    db.select({ id: companies.id, name: companies.legalName }).from(companies).where(eq6(companies.familyId, familyId))
  ]);
  const names = new Map([...peopleRows, ...companyRows].map((row) => [row.id, row.name]));
  const documentIds = rows.map((row) => row.documentId).filter((id) => Boolean(id));
  const documentRows = documentIds.length ? await db.select({ id: documents.id, currentVersion: documents.currentVersion, updatedAt: documents.updatedAt }).from(documents).where(inArray(documents.id, documentIds)) : [];
  const documentsById = new Map(documentRows.map((row) => [row.id, row]));
  return rows.map((row) => ({
    ...row,
    subjectName: names.get(row.subjectId) ?? null,
    documentCurrentVersion: row.documentId ? documentsById.get(row.documentId)?.currentVersion ?? 0 : 0,
    documentUpdatedAt: row.documentId ? documentsById.get(row.documentId)?.updatedAt ?? null : null
  }));
}
async function updateCertidaoRecord(input) {
  const db = await requireDatabase();
  const current = await getCertidaoRecord(input.certidaoId);
  if (!current) throw new Error("Certid\xE3o n\xE3o encontrada.");
  await db.update(certidoes).set({
    status: input.status ?? current.status,
    validUntil: input.validUntil !== void 0 ? input.validUntil || null : current.validUntil,
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq6(certidoes.id, input.certidaoId));
  return current;
}

// server/features/documents/person-document-categories.ts
var UNION_DOC_BY_STATUS = {
  CASADO: "Certid\xE3o de casamento",
  UNIAO_ESTAVEL: "Escritura ou declara\xE7\xE3o de uni\xE3o est\xE1vel",
  DIVORCIADO: "Certid\xE3o de casamento com averba\xE7\xE3o",
  VIUVO: "Certid\xE3o de casamento com averba\xE7\xE3o"
};
var UNION_DOC_CATEGORIES = [
  "Certid\xE3o de casamento",
  "Escritura ou declara\xE7\xE3o de uni\xE3o est\xE1vel",
  "Certid\xE3o de casamento com averba\xE7\xE3o"
];
var COUPLE_SHARED_CATEGORIES = [
  ...UNION_DOC_CATEGORIES,
  "Comprovante de endere\xE7o"
];
function isCoupleSharedCategory(category) {
  return COUPLE_SHARED_CATEGORIES.includes(category);
}
function unionDocForCivilStatus(civilStatus) {
  if (!civilStatus) return null;
  return UNION_DOC_BY_STATUS[civilStatus] ?? null;
}
function computePersonCategories(person) {
  const unionDoc = unionDocForCivilStatus(person.civilStatus);
  const categories = ["IRPF", "CPF/RG ou CNH"];
  if (unionDoc) categories.push(unionDoc);
  categories.push("Comprovante de endere\xE7o", "Passaporte");
  if (person.vinculo === "CONJUGE") {
    return categories.filter((category) => !isCoupleSharedCategory(category));
  }
  return categories;
}

// server/features/leads/lead-review-repository.ts
async function acceptLeadRecord(input, reviewedBy) {
  const lead = await getLeadRecord(input.leadId);
  if (!lead) throw new Error("Interessado n\xE3o encontrado.");
  if (lead.status !== "PENDENTE") throw new Error("Este interessado j\xE1 foi analisado.");
  if (!isCpfValido(lead.taxId)) {
    throw new Error("CPF do interessado \xE9 inv\xE1lido. Recuse este lead e solicite um novo envio.");
  }
  const db = await requireDatabase();
  const result = await db.transaction(async (tx) => {
    const familyId = createId();
    const projectId = createId();
    await tx.insert(families).values({ id: familyId, name: input.familyName, createdBy: String(reviewedBy) });
    await tx.insert(projects).values({ id: projectId, familyId, title: input.familyName });
    const personId = createId();
    if (input.civilStatus) {
      await tx.update(people).set({ isPrimaryContact: false }).where(eq7(people.familyId, familyId));
    }
    await tx.insert(people).values({
      id: personId,
      familyId,
      fullName: lead.fullName,
      email: lead.email,
      taxId: lead.taxId,
      birthDate: lead.birthDate,
      civilStatus: input.civilStatus,
      maritalRegime: input.maritalRegime,
      vinculo: "TITULAR",
      isPrimaryContact: true
    });
    await tx.insert(documents).values(
      computePersonCategories({ vinculo: "TITULAR", civilStatus: input.civilStatus }).map((category) => ({
        id: createId(),
        familyId,
        entityType: "PESSOA",
        entityId: personId,
        category,
        status: "PENDENTE",
        currentVersion: 0,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }))
    );
    const accepted = await tx.update(leads).set({ status: "ACEITO", familyId, reviewedBy }).where(and4(eq7(leads.id, input.leadId), eq7(leads.status, "PENDENTE"))).returning({ id: leads.id });
    if (accepted.length === 0) throw new Error("Este interessado j\xE1 foi analisado.");
    return { familyId, personId };
  });
  await ensureCertidoesForSubject({ familyId: result.familyId, scope: "PESSOA", subjectId: result.personId });
  return result;
}
async function rejectLeadRecord(leadId, reviewedBy, reviewNote) {
  const lead = await getLeadRecord(leadId);
  if (!lead) throw new Error("Interessado n\xE3o encontrado.");
  if (lead.status !== "PENDENTE") throw new Error("Este interessado j\xE1 foi analisado.");
  const db = await requireDatabase();
  const rejected = await db.update(leads).set({ status: "RECUSADO", reviewedBy, reviewNote: reviewNote || null }).where(and4(eq7(leads.id, leadId), eq7(leads.status, "PENDENTE"))).returning({ id: leads.id });
  if (rejected.length === 0) throw new Error("Este interessado j\xE1 foi analisado.");
  return { success: true, leadId, fullName: lead.fullName };
}

// server/features/leads/lead-repository.ts
var LEAD_LIST_LIMIT = 200;
var leadsTableEnsured = false;
async function ensureLeadsTable(db) {
  if (leadsTableEnsured) return;
  try {
    await db.execute(sql4`
      DO $$ BEGIN
        CREATE TYPE "leadStatus" AS ENUM('PENDENTE', 'ACEITO', 'RECUSADO');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
      CREATE TABLE IF NOT EXISTS "leads" (
        "id" varchar(36) PRIMARY KEY NOT NULL, "fullName" varchar(160) NOT NULL,
        "taxId" varchar(20) NOT NULL, "email" varchar(320) NOT NULL, "birthDate" date NOT NULL,
        "fileName" varchar(255) NOT NULL, "mimeType" varchar(100) NOT NULL,
        "storageKey" varchar(500) NOT NULL, "status" "leadStatus" DEFAULT 'PENDENTE' NOT NULL,
        "reviewedBy" integer, "reviewNote" text, "familyId" varchar(36),
        "createdAt" timestamp DEFAULT now() NOT NULL, "updatedAt" timestamp DEFAULT now() NOT NULL
      );
    `);
    leadsTableEnsured = true;
  } catch (error) {
    console.warn("[leads] ensureLeadsTable error:", error);
  }
}
async function createLeadRecord(input) {
  if (!ALLOWED_LEAD_MIME_TYPES.has(input.mimeType)) {
    throw new Error("Tipo de arquivo n\xE3o permitido. Envie uma imagem (JPEG/PNG/WEBP) ou PDF.");
  }
  const bytes = Buffer.from(input.base64Data, "base64");
  assertStorageSize(bytes);
  if (!matchesMimeMagicBytes(bytes, input.mimeType)) {
    throw new Error("O conte\xFAdo do arquivo n\xE3o corresponde ao tipo informado.");
  }
  const db = await requireDatabase();
  await ensureLeadsTable(db);
  const id = createId();
  const stored = await storagePut(`leads/${id}/${input.fileName}`, bytes, input.mimeType);
  await db.insert(leads).values({
    id,
    fullName: input.fullName,
    taxId: input.taxId,
    email: input.email.toLowerCase().trim(),
    birthDate: input.birthDate,
    fileName: input.fileName,
    mimeType: input.mimeType,
    storageKey: stored.key.split("\\").join("/"),
    status: "PENDENTE"
  });
  return { id };
}
async function listLeadRecords() {
  const db = await requireDatabase();
  const rows = await db.select().from(leads).orderBy(desc2(leads.createdAt)).limit(LEAD_LIST_LIMIT);
  return Promise.all(rows.map(async (lead) => ({ ...lead, fileUrl: await storageGetSignedUrl(lead.storageKey) })));
}
async function getLeadRecord(leadId) {
  const db = await requireDatabase();
  const [lead] = await db.select().from(leads).where(eq8(leads.id, leadId)).limit(1);
  return lead ?? null;
}
async function getLeadRecordByStorageKey(storageKey) {
  const db = await requireDatabase();
  const [lead] = await db.select().from(leads).where(eq8(leads.storageKey, storageKey)).limit(1);
  return lead ?? null;
}

// server/_core/storageProxy.ts
init_logger();
var MIME_BY_EXT = {
  ".pdf": "application/pdf",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
};
function extractStorageKey(req) {
  const params = req.params;
  return params["0"];
}
function registerStorageProxy(app2) {
  app2.get(["/api/local-storage/*", "/local-storage/*"], async (req, res) => {
    let authenticatedUser;
    try {
      const session = await authenticateRequest(req);
      authenticatedUser = session.user;
    } catch {
      res.status(401).send("N\xE3o autenticado.");
      return;
    }
    const storageKey = extractStorageKey(req);
    if (!storageKey) {
      res.status(400).send("Chave de storage ausente.");
      return;
    }
    const versionRow = await getDocumentVersionByStorageKey(storageKey);
    if (!versionRow) {
      const lead = await getLeadRecordByStorageKey(storageKey);
      if (!lead) {
        res.status(404).send("Arquivo n\xE3o encontrado.");
        return;
      }
      if (authenticatedUser.role !== "SOCIO" && authenticatedUser.role !== "ADMIN") {
        res.status(403).send("Acesso n\xE3o autorizado a este arquivo.");
        return;
      }
    } else {
      const allowed = await userHasFamilyAccess(authenticatedUser, versionRow.familyId);
      if (!allowed) {
        res.status(403).send("Acesso n\xE3o autorizado a este documento.");
        return;
      }
    }
    try {
      const exists = await storedFileExists(storageKey);
      if (!exists) {
        res.status(404).send("Arquivo n\xE3o encontrado.");
        return;
      }
      const buffer = await readStoredFile(storageKey);
      const ext = path3.extname(storageKey).toLowerCase();
      const safeFileName = path3.basename(storageKey).replace(/["\r\n]/g, "_");
      res.set("Content-Type", MIME_BY_EXT[ext] ?? "application/octet-stream");
      res.set("X-Content-Type-Options", "nosniff");
      res.set("Content-Disposition", `attachment; filename="${safeFileName}"`);
      res.set("Cache-Control", "no-store");
      res.send(buffer);
    } catch (error) {
      logError("storage_proxy.read_failed", { reason: String(error) });
      res.status(500).send("Erro ao ler arquivo.");
    }
  });
}

// server/_core/timing.ts
function serverTimingMiddleware(metricName = "trpc") {
  return (_req, res, next) => {
    const startNs = process.hrtime.bigint();
    const originalWriteHead = res.writeHead.bind(res);
    let applied = false;
    res.writeHead = function patchedWriteHead(...args) {
      if (!applied && !res.headersSent) {
        applied = true;
        const durationMs = Number(process.hrtime.bigint() - startNs) / 1e6;
        const existing = res.getHeader("Server-Timing");
        const entry = `${metricName};dur=${durationMs.toFixed(1)}`;
        res.setHeader("Server-Timing", existing ? `${existing}, ${entry}` : entry);
      }
      return originalWriteHead(...args);
    };
    next();
  };
}

// server/_core/systemRouter.ts
import { z as z8 } from "zod";

// server/_core/notification.ts
init_logger();
async function notifyOwner({ title, content }) {
  logInfo("owner.notify", { title, content });
  return true;
}

// server/_core/trpc.ts
init_logger();
import { initTRPC, TRPCError as TRPCError3 } from "@trpc/server";
import superjson from "superjson";
import { ZodError } from "zod";
function isRateLimitError(cause) {
  return cause instanceof Error && cause.name === "RateLimitError";
}
var ERROR_META_KEY = "data";
function formatTrpcError(opts) {
  const { shape, error } = opts;
  if (error.cause instanceof ZodError) {
    const issues = error.cause.issues;
    const fields = Object.fromEntries(
      issues.map((issue) => [issue.path.join("."), issue.message])
    );
    return {
      ...shape,
      message: issues[0]?.message ?? "Dados inv\xE1lidos.",
      [ERROR_META_KEY]: { ...shape[ERROR_META_KEY], fields }
    };
  }
  if (error.code === "INTERNAL_SERVER_ERROR") {
    logError("trpc.internal_error", {
      path: shape[ERROR_META_KEY]?.path,
      message: error.message
    });
    return { ...shape, message: "Erro interno. Tente novamente em instantes." };
  }
  return shape;
}
var trpc = initTRPC.context().create({
  transformer: superjson,
  errorFormatter: formatTrpcError
});
var mapRateLimitError = trpc.middleware(async ({ next }) => {
  const result = await next();
  if (!result.ok && isRateLimitError(result.error.cause)) {
    throw new TRPCError3({
      code: "TOO_MANY_REQUESTS",
      message: result.error.cause.message
    });
  }
  return result;
});
var router = trpc.router;
var publicProcedure = trpc.procedure.use(mapRateLimitError);
var requireUser2 = trpc.middleware(async ({ ctx, next }) => {
  if (!ctx.user) {
    throw new TRPCError3({ code: "UNAUTHORIZED", message: UNAUTHED_ERR_MSG });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});
var protectedProcedure = publicProcedure.use(requireUser2);
var requireAdmin = trpc.middleware(async ({ ctx, next }) => {
  if (!ctx.user || ctx.user.role !== "ADMIN") {
    throw new TRPCError3({ code: "FORBIDDEN", message: NOT_ADMIN_ERR_MSG });
  }
  return next({ ctx: { ...ctx, user: ctx.user } });
});
var adminProcedure = publicProcedure.use(requireAdmin);

// server/_core/systemRouter.ts
var systemRouter = router({
  health: publicProcedure.input(
    z8.object({
      timestamp: z8.number().min(0, "timestamp cannot be negative")
    })
  ).query(() => ({
    ok: true
  })),
  notifyOwner: adminProcedure.input(
    z8.object({
      title: z8.string().min(1, "title is required"),
      content: z8.string().min(1, "content is required")
    })
  ).mutation(async ({ input }) => {
    const delivered = await notifyOwner(input);
    return {
      success: delivered
    };
  })
});

// server/features/companies/company-router.ts
import { z as z14 } from "zod";

// server/features/people/person-create-repository.ts
init_schema();
init_database();
import { and as and11, eq as eq15 } from "drizzle-orm";

// server/features/documents/dependent-irpf.ts
init_schema();
init_database();
import { and as and5, eq as eq9, inArray as inArray2, ne as ne2 } from "drizzle-orm";

// server/features/_shared/errors.ts
import { TRPCError as TRPCError4 } from "@trpc/server";
var badRequest = (message) => new TRPCError4({ code: "BAD_REQUEST", message });
var notFound = (message) => new TRPCError4({ code: "NOT_FOUND", message });
var conflict = (message) => new TRPCError4({ code: "CONFLICT", message });

// server/features/documents/dependent-irpf.ts
async function findPrimaryContactId(familyId) {
  const db = await requireDatabase();
  const [titular] = await db.select({ id: people.id }).from(people).where(
    and5(eq9(people.familyId, familyId), eq9(people.isPrimaryContact, true))
  ).limit(1);
  return titular?.id ?? null;
}
async function getIrpfStatus(familyId, personId) {
  const db = await requireDatabase();
  const [irpf] = await db.select({ status: documents.status }).from(documents).where(
    and5(
      eq9(documents.familyId, familyId),
      eq9(documents.entityType, "PESSOA"),
      eq9(documents.entityId, personId),
      eq9(documents.category, "IRPF")
    )
  ).limit(1);
  return irpf?.status ?? null;
}
async function syncDependentIrpfStatus(familyId) {
  const titularId = await findPrimaryContactId(familyId);
  if (!titularId) return 0;
  const titularStatus = await getIrpfStatus(familyId, titularId);
  if (!titularStatus) return 0;
  const db = await requireDatabase();
  const dependents = await db.select({ id: people.id }).from(people).where(
    and5(
      eq9(people.familyId, familyId),
      eq9(people.isDependent, true),
      ne2(people.id, titularId)
    )
  );
  if (!dependents.length) return 0;
  const updated = await db.update(documents).set({ status: titularStatus }).where(
    and5(
      eq9(documents.familyId, familyId),
      eq9(documents.entityType, "PESSOA"),
      inArray2(documents.entityId, dependents.map((row) => row.id)),
      eq9(documents.category, "IRPF")
    )
  ).returning({ id: documents.id });
  return updated.length;
}
async function assertIrpfUploadAllowed(document) {
  if (document.entityType !== "PESSOA" || document.category !== "IRPF") return;
  const db = await requireDatabase();
  const [person] = await db.select({ isDependent: people.isDependent, vinculo: people.vinculo }).from(people).where(eq9(people.id, document.entityId)).limit(1);
  if (person?.isDependent && person.vinculo !== "TITULAR") {
    throw badRequest(
      "O IRPF do dependente herda o IRPF do titular \u2014 upload bloqueado."
    );
  }
}

// server/features/people/normalize-name.ts
function normalizePersonName(value) {
  if (!value) return "";
  return value.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
}

// server/features/people/person-guards.ts
init_schema();
import { and as and10, eq as eq14, ne as ne3 } from "drizzle-orm";
init_family_storage_path();

// server/features/families/family-repository.ts
init_schema();
init_database();
import { and as and8, desc as desc4, eq as eq12, inArray as inArray5 } from "drizzle-orm";

// server/features/families/family-dashboard-repository.ts
init_schema();
init_database();
import { count, desc as desc3, inArray as inArray4 } from "drizzle-orm";

// server/features/families/managed-wealth-repository.ts
init_schema();
import { and as and7, eq as eq11, inArray as inArray3, notInArray } from "drizzle-orm";

// shared/domain/company-valuation.ts
var ESTIMATED_VALUE_ASSET_KEYS = [
  "cashAndEquivalents",
  "inventory",
  "accountsReceivable",
  "investments",
  "fixedAssets",
  "retainedEarnings"
];
var ESTIMATED_VALUE_LIABILITY_KEYS = [
  "laborLiabilities",
  "taxLiabilities",
  "financing"
];
function toNumberOrNull(value) {
  if (value === null || value === void 0 || value === "") return null;
  const parsed2 = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed2) ? parsed2 : null;
}
function computeEstimatedValue(input) {
  const assets = ESTIMATED_VALUE_ASSET_KEYS.map((key) => toNumberOrNull(input[key]));
  const liabilities = ESTIMATED_VALUE_LIABILITY_KEYS.map((key) => toNumberOrNull(input[key]));
  if ([...assets, ...liabilities].every((value) => value === null)) return null;
  const sum = (values) => values.reduce((total, value) => total + (value ?? 0), 0);
  return round2(sum(assets) - sum(liabilities));
}

// shared/domain/portfolio-wealth.ts
var round22 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;
function computePortfolioWealth(input) {
  const propertiesTotal = input.properties.reduce(
    (acc, property) => acc + (toNumberOrNull(property.marketValue) ?? 0),
    0
  );
  const companiesTotal = input.companyDetails.reduce(
    (acc, detailsRow) => acc + (computeEstimatedValue(detailsRow) ?? 0),
    0
  );
  const otherAssetsTotal = input.otherAssets.reduce(
    (acc, asset) => acc + (toNumberOrNull(asset.declaredValue) ?? 0),
    0
  );
  return {
    properties: round22(propertiesTotal),
    companies: round22(companiesTotal),
    otherAssets: round22(otherAssetsTotal),
    total: round22(propertiesTotal + companiesTotal + otherAssetsTotal)
  };
}

// server/features/families/managed-wealth-repository.ts
init_database();
var EMPTY_MANAGED_WEALTH = {
  properties: 0,
  companies: 0,
  otherAssets: 0,
  total: 0
};
async function getClientFamilyIds(userId) {
  const db = await requireDatabase();
  const accessRows = await db.select({ familyId: familyAccess.familyId }).from(familyAccess).where(eq11(familyAccess.userId, userId));
  return accessRows.map((accessRow) => accessRow.familyId);
}
async function getManagedWealth(allowedFamilyIds) {
  const db = await requireDatabase();
  if (allowedFamilyIds !== void 0 && allowedFamilyIds.length === 0) {
    return { ...EMPTY_MANAGED_WEALTH };
  }
  const projectRows = await db.select({ familyId: projects.familyId, status: projects.status }).from(projects);
  const inactiveFamilyIds = projectRows.filter((row) => row.status !== "ATIVO").map((row) => row.familyId);
  const scopeFilter = (column) => and7(
    allowedFamilyIds ? inArray3(column, allowedFamilyIds) : void 0,
    inactiveFamilyIds.length ? notInArray(column, inactiveFamilyIds) : void 0
  );
  const [propertyRows, companyBalanceRows, assetRows] = await Promise.all([
    db.select({ marketValue: properties.marketValue }).from(properties).where(scopeFilter(properties.familyId)),
    db.select({
      cashAndEquivalents: companyDetails.cashAndEquivalents,
      inventory: companyDetails.inventory,
      accountsReceivable: companyDetails.accountsReceivable,
      investments: companyDetails.investments,
      fixedAssets: companyDetails.fixedAssets,
      retainedEarnings: companyDetails.retainedEarnings,
      taxLiabilities: companyDetails.taxLiabilities,
      laborLiabilities: companyDetails.laborLiabilities,
      financing: companyDetails.financing
    }).from(companyDetails).innerJoin(companies, eq11(companies.id, companyDetails.companyId)).where(scopeFilter(companies.familyId)),
    db.select({ declaredValue: otherAssets.declaredValue }).from(otherAssets).where(scopeFilter(otherAssets.familyId))
  ]);
  return computePortfolioWealth({
    properties: propertyRows,
    companyDetails: companyBalanceRows,
    otherAssets: assetRows
  });
}
async function getClientManagedWealth(userId) {
  return getManagedWealth(await getClientFamilyIds(userId));
}

// server/features/families/family-dashboard-repository.ts
async function getDashboardData(allowedFamilyIds) {
  const db = await requireDatabase();
  const scoped = allowedFamilyIds !== void 0;
  if (scoped && allowedFamilyIds.length === 0) {
    return { totalFamilies: 0, totalPeople: 0, totalDocuments: 0, families: [] };
  }
  const allFamilies = await db.select({
    id: families.id,
    name: families.name,
    updatedAt: families.updatedAt
  }).from(families).where(scoped ? inArray4(families.id, allowedFamilyIds) : void 0).orderBy(desc3(families.updatedAt));
  if (allFamilies.length === 0) {
    return { totalFamilies: 0, totalPeople: 0, totalDocuments: 0, families: [] };
  }
  const familyIds = scoped ? allowedFamilyIds : allFamilies.map((row) => row.id);
  const [peopleCounts, documentCounts] = await Promise.all([
    db.select({ familyId: people.familyId, count: count() }).from(people).where(inArray4(people.familyId, familyIds)).groupBy(people.familyId),
    db.select({ familyId: documents.familyId, count: count() }).from(documents).where(inArray4(documents.familyId, familyIds)).groupBy(documents.familyId)
  ]);
  const peopleByFamily = new Map(peopleCounts.map((row) => [row.familyId, Number(row.count)]));
  const docsByFamily = new Map(documentCounts.map((row) => [row.familyId, Number(row.count)]));
  let totalPeople = 0;
  let totalDocuments = 0;
  const familySummaries = allFamilies.map((familyRow) => {
    const peopleCount = peopleByFamily.get(familyRow.id) ?? 0;
    const documentsCount = docsByFamily.get(familyRow.id) ?? 0;
    totalPeople += peopleCount;
    totalDocuments += documentsCount;
    return {
      id: familyRow.id,
      name: familyRow.name,
      updatedAt: familyRow.updatedAt,
      peopleCount,
      documentsCount
    };
  });
  return {
    totalFamilies: familySummaries.length,
    totalPeople,
    totalDocuments,
    families: familySummaries
  };
}
async function getClientDashboardData(userId) {
  return getDashboardData(await getClientFamilyIds(userId));
}
async function listStorageFiles(allowedFolders) {
  const db = await requireDatabase();
  const allKeys = await db.select({ key: fileBlobs.key, sizeBytes: fileBlobs.sizeBytes }).from(fileBlobs);
  const folderMap = /* @__PURE__ */ new Map();
  for (const { key, sizeBytes } of allKeys) {
    const folderName = key.split("/")[0];
    if (!folderName) continue;
    folderMap.set(folderName, (folderMap.get(folderName) ?? 0) + (sizeBytes ?? 0));
  }
  const targetFolders = allowedFolders !== void 0 ? allowedFolders : Array.from(folderMap.keys());
  return targetFolders.filter((folder) => folderMap.has(folder)).map((folder) => ({
    path: folder,
    size: folderMap.get(folder) ?? 0,
    isDirectory: true
  }));
}
async function listClientStorageFiles(userId) {
  const allowedFamilyIds = await getClientFamilyIds(userId);
  if (allowedFamilyIds.length === 0) return [];
  const { resolveFamilyStorageFolder: resolveFamilyStorageFolder2 } = await Promise.resolve().then(() => (init_family_storage_path(), family_storage_path_exports));
  const folders = await Promise.all(
    allowedFamilyIds.map((familyId) => resolveFamilyStorageFolder2(familyId))
  );
  return listStorageFiles(folders);
}

// server/features/families/family-repository.ts
async function createFamilyRecord(input, createdBy) {
  const db = await requireDatabase();
  const familyId = createId();
  const projectId = createId();
  await db.transaction(async (tx) => {
    await tx.insert(families).values({
      id: familyId,
      name: input.name,
      notes: input.notes,
      createdBy: String(createdBy)
    });
    await tx.insert(projects).values({ id: projectId, familyId, title: input.name });
    await tx.insert(projectObjectives).values(
      input.objectives.map((objective) => ({ id: createId(), projectId, objective }))
    );
  });
  return { familyId, projectId };
}
async function listFamilyRecords() {
  const db = await requireDatabase();
  const records = await db.select().from(families).orderBy(desc4(families.updatedAt));
  if (!records.length) return [];
  const familyIds = records.map((record) => record.id);
  const [accessRows, projectRows, titularRows] = await Promise.all([
    db.select({ familyId: familyAccess.familyId }).from(familyAccess).where(
      and8(
        inArray5(familyAccess.familyId, familyIds),
        eq12(familyAccess.accessRole, "CLIENTE")
      )
    ),
    db.select({ familyId: projects.familyId, status: projects.status }).from(projects).where(inArray5(projects.familyId, familyIds)),
    db.select({
      familyId: people.familyId,
      fullName: people.fullName,
      email: people.email,
      phone: people.phone
    }).from(people).where(and8(inArray5(people.familyId, familyIds), eq12(people.isPrimaryContact, true)))
  ]);
  const familyIdsWithAccess = new Set(accessRows.map((row) => row.familyId));
  const statusByFamily = new Map(projectRows.map((row) => [row.familyId, row.status]));
  const titularByFamily = new Map(titularRows.map((row) => [row.familyId, row]));
  return records.map((record) => {
    const titular = titularByFamily.get(record.id);
    return {
      ...record,
      hasClientAccess: familyIdsWithAccess.has(record.id),
      status: statusByFamily.get(record.id) ?? "ATIVO",
      titularName: titular?.fullName ?? null,
      titularEmail: titular?.email ?? null,
      titularPhone: titular?.phone ?? null
    };
  });
}
async function getFamilyRecord(familyId) {
  const db = await requireDatabase();
  const [family] = await db.select().from(families).where(eq12(families.id, familyId)).limit(1);
  if (!family) return null;
  const [project] = await db.select().from(projects).where(eq12(projects.familyId, familyId)).limit(1);
  const objectiveRows = project ? await db.select().from(projectObjectives).where(eq12(projectObjectives.projectId, project.id)) : [];
  return {
    ...family,
    status: project?.status ?? "ATIVO",
    objectives: objectiveRows.map((row) => row.objective)
  };
}
async function setProjectStatusRecord(familyId, status) {
  const db = await requireDatabase();
  const updated = await db.update(projects).set({ status }).where(eq12(projects.familyId, familyId)).returning({ id: projects.id });
  if (!updated.length) throw notFound("Projeto n\xE3o encontrado.");
  return { familyId, status };
}

// server/features/people/person-guards.ts
init_database();

// server/features/people/person-types.ts
import { z as z9 } from "zod";

// server/features/people/person-validation.ts
var marriedStatuses = /* @__PURE__ */ new Set(["CASADO", "UNIAO_ESTAVEL"]);
function collectTitularIssues(person) {
  if (person.vinculo !== "TITULAR") return [];
  const issues = [];
  if (!person.email?.trim()) issues.push({ path: ["email"], message: "E-mail obrigat\xF3rio para o titular." });
  if (!person.phone || !isTelefoneValido(person.phone)) issues.push({ path: ["phone"], message: "Telefone obrigat\xF3rio para o titular (DDD + n\xFAmero)." });
  if (person.isDependent) issues.push({ path: ["isDependent"], message: "O titular n\xE3o pode ser marcado como dependente." });
  return issues;
}
function collectIdentityAndAddressIssues(person) {
  const issues = [];
  const needsParent = person.vinculo === "NETO" || person.vinculo === "BISNETO";
  if (needsParent && !person.parentPersonId) {
    issues.push({
      path: ["parentPersonId"],
      message: person.vinculo === "NETO" ? "Neto(a) precisa de um filho(a) como pai/m\xE3e." : "Bisneto(a) precisa de um neto(a) como pai/m\xE3e."
    });
  }
  if (!person.taxId || !isCpfValido(person.taxId)) issues.push({ path: ["taxId"], message: "CPF inv\xE1lido." });
  if (!person.birthDate || !isNascimentoValido(person.birthDate)) issues.push({ path: ["birthDate"], message: "Data de nascimento inv\xE1lida." });
  if (person.phone && !isTelefoneValido(person.phone)) issues.push({ path: ["phone"], message: "Telefone inv\xE1lido. Use DDD + n\xFAmero." });
  if (!person.addressSameAsPrimary && (!person.city?.trim() || !person.uf)) {
    issues.push({ path: ["city"], message: "Informe a cidade e a UF do endere\xE7o." });
  }
  return [...issues, ...collectTitularIssues(person)];
}
function collectMinorCivilIssues(person) {
  const issues = [];
  if (person.civilStatus && person.civilStatus !== "SOLTEIRO") issues.push({ path: ["civilStatus"], message: "Menores de 18 anos s\xE3o sempre solteiros." });
  if (person.maritalRegime && person.maritalRegime !== "NA") issues.push({ path: ["maritalRegime"], message: "Menores de 18 anos n\xE3o t\xEAm regime de bens." });
  if (person.spouseName?.trim()) issues.push({ path: ["spouseName"], message: "Menores de 18 anos n\xE3o t\xEAm c\xF4njuge." });
  return issues;
}
function collectCivilIssues(person) {
  const birthDate = person.birthDate ?? "";
  const isMinor2 = isNascimentoValido(birthDate) && idadeEmAnosCompletos(birthDate) < 18;
  if (isMinor2) return collectMinorCivilIssues(person);
  if (person.vinculo === "CONJUGE") return [];
  if (!person.civilStatus) return [{ path: ["civilStatus"], message: "Informe o estado civil." }];
  if (!marriedStatuses.has(person.civilStatus)) return [];
  const issues = [];
  if (!person.maritalRegime) issues.push({ path: ["maritalRegime"], message: "Informe o regime de bens." });
  if (!person.spouseName?.trim()) issues.push({ path: ["spouseName"], message: "Informe o nome do c\xF4njuge." });
  return issues;
}
function collectPersonIssues(person) {
  return [...collectIdentityAndAddressIssues(person), ...collectCivilIssues(person)];
}
function isMarriedStatus(status) {
  return Boolean(status && marriedStatuses.has(status));
}

// server/features/people/person-types.ts
var vinculoSchema = z9.enum(["TITULAR", "CONJUGE", "FILHO", "NETO", "BISNETO"]);
var personBaseSchema = z9.object({
  familyId: z9.string().min(1),
  fullName: z9.string().trim().min(3).max(160),
  email: z9.string().email("E-mail inv\xE1lido.").optional().or(z9.literal("")),
  taxId: z9.string().transform((value) => normalizarCpf(value)).refine((value) => isCpfValido(value), "CPF inv\xE1lido."),
  birthDate: z9.string().min(1, "Informe a data de nascimento."),
  phone: z9.string().optional().or(z9.literal("")).transform((value) => value ? normalizarTelefone(value) : ""),
  vinculo: vinculoSchema,
  parentPersonId: z9.string().min(1).optional(),
  spouseName: z9.string().max(160).optional(),
  spouseCpf: z9.string().max(20).optional().or(z9.literal("")).transform((value) => value ? normalizarCpf(value) : "").refine((value) => !value || isCpfValido(value), "CPF do c\xF4njuge inv\xE1lido."),
  civilStatus: civilStatusSchema.optional(),
  maritalRegime: maritalRegimeSchema.optional(),
  exSpouseNote: z9.string().max(1e3).optional(),
  isPrimaryContact: z9.boolean().optional(),
  isDependent: z9.boolean().optional(),
  addressSameAsPrimary: z9.boolean().optional(),
  cep: z9.string().max(8).optional().or(z9.literal("")),
  street: z9.string().max(160).optional().or(z9.literal("")),
  number: z9.string().max(20).optional().or(z9.literal("")),
  complement: z9.string().max(80).optional().or(z9.literal("")),
  district: z9.string().max(80).optional().or(z9.literal("")),
  city: z9.string().max(120).optional().or(z9.literal("")),
  uf: ufSchema.optional()
});
var personInputSchema = personBaseSchema.superRefine((fields, ctx) => {
  for (const issue of collectPersonIssues(fields)) {
    ctx.addIssue({ code: "custom", path: issue.path, message: issue.message });
  }
});
var personUpdateSchema = personBaseSchema.omit({ vinculo: true, parentPersonId: true, isPrimaryContact: true }).extend({ personId: z9.string().min(1) });
var setPrimaryContactSchema = z9.object({ familyId: z9.string().min(1), personId: z9.string().min(1) });
var removePersonSchema = z9.object({ familyId: z9.string().min(1), personId: z9.string().min(1) });
var personAttachmentSchema = z9.object({
  category: z9.string().min(2).max(80),
  fileName: z9.string().min(1).max(255),
  mimeType: z9.string().min(1).max(120),
  base64Data: z9.string().min(8).max(8e6)
});
var attachDocumentsSchema = z9.object({
  familyId: z9.string().min(1),
  personId: z9.string().min(1),
  attachments: z9.array(personAttachmentSchema).min(1).max(8)
});

// server/features/people/person-queries.ts
init_schema();
init_database();
import { and as and9, eq as eq13 } from "drizzle-orm";
async function getPersonRecord(personId) {
  const db = await requireDatabase();
  const [result] = await db.select().from(people).where(eq13(people.id, personId)).limit(1);
  return result ?? null;
}
async function listPeopleByFamily(familyId) {
  const db = await requireDatabase();
  return db.select().from(people).where(eq13(people.familyId, familyId));
}
async function getPrimaryContact(familyId) {
  const db = await requireDatabase();
  const [primary] = await db.select().from(people).where(and9(eq13(people.familyId, familyId), eq13(people.isPrimaryContact, true))).limit(1);
  if (primary) return primary;
  const [byVinculo] = await db.select().from(people).where(and9(eq13(people.familyId, familyId), eq13(people.vinculo, "TITULAR"))).limit(1);
  return byVinculo ?? null;
}

// server/features/people/person-guards.ts
async function assertCpfNotUsedByAnotherFamily(taxId, familyId) {
  const conflictingFamilyId = await findFamilyIdByPrimaryContactCpf(taxId, familyId);
  if (!conflictingFamilyId) return;
  const conflictingFamily = await getFamilyRecord(conflictingFamilyId);
  const familyLabel = conflictingFamily?.name ?? `fam\xEDlia ${conflictingFamilyId}`;
  throw new Error(
    `Este CPF j\xE1 consta como titular de outro projeto (\xAB${familyLabel}\xBB). Um CPF s\xF3 pode ser titular de um projeto. Corrija o CPF ou ajuste o cadastro no outro projeto.`
  );
}
async function assertParentMatches(familyId, parentPersonId, expectedVinculo) {
  const db = await requireDatabase();
  const [parent] = await db.select({ id: people.id, vinculo: people.vinculo, fullName: people.fullName }).from(people).where(and10(eq14(people.id, parentPersonId), eq14(people.familyId, familyId))).limit(1);
  if (!parent) throw new Error("Pai/m\xE3e n\xE3o encontrado nesta fam\xEDlia.");
  if (parent.vinculo !== expectedVinculo) {
    throw new Error(
      expectedVinculo === "FILHO" ? "O pai/m\xE3e de um neto(a) deve ter v\xEDnculo Filho(a)." : "O pai/m\xE3e de um bisneto(a) deve ter v\xEDnculo Neto(a)."
    );
  }
  return parent;
}
function isMinor(birthDate) {
  return Boolean(birthDate && isNascimentoValido(birthDate) && idadeEmAnosCompletos(birthDate) < 18);
}
function resolveCivilFields(input) {
  let civilStatus = input.civilStatus ?? void 0;
  let maritalRegime = input.maritalRegime ?? void 0;
  if (isMinor(input.birthDate)) {
    civilStatus = "SOLTEIRO";
    maritalRegime = "NA";
  } else if (input.vinculo === "CONJUGE") {
    civilStatus = civilStatus ?? "CASADO";
    maritalRegime = maritalRegime ?? "CPB";
  } else if (civilStatus && !isMarriedStatus(civilStatus)) {
    maritalRegime = "NA";
  }
  return {
    civilStatus,
    maritalRegime
  };
}
async function assertCpfNotDuplicatedInFamily(familyId, taxId, excludePersonId) {
  const db = await requireDatabase();
  const condition = excludePersonId ? and10(eq14(people.familyId, familyId), eq14(people.taxId, taxId), ne3(people.id, excludePersonId)) : and10(eq14(people.familyId, familyId), eq14(people.taxId, taxId));
  const [duplicate] = await db.select({ id: people.id, fullName: people.fullName }).from(people).where(condition).limit(1);
  if (duplicate) throw new Error(`Este CPF j\xE1 est\xE1 cadastrado neste projeto (${duplicate.fullName}).`);
}
async function assertConjugeNotDuplicated(familyId) {
  const db = await requireDatabase();
  const [existing] = await db.select({ id: people.id }).from(people).where(and10(eq14(people.familyId, familyId), eq14(people.vinculo, "CONJUGE"))).limit(1);
  if (existing) throw new Error("Este projeto j\xE1 possui um c\xF4njuge. Edite o registro existente.");
}
async function assertTitularExistsForDependent(familyId) {
  if (!await getPrimaryContact(familyId)) {
    throw new Error("Esta fam\xEDlia ainda n\xE3o tem titular marcado. Defina o titular antes de marcar um dependente.");
  }
}
async function assertBirthAfterParent(familyId, parentPersonId, birthDate) {
  const db = await requireDatabase();
  const [parent] = await db.select({ birthDate: people.birthDate, fullName: people.fullName }).from(people).where(and10(eq14(people.id, parentPersonId), eq14(people.familyId, familyId))).limit(1);
  if (parent?.birthDate && birthDate < parent.birthDate) {
    throw new Error(`Data de nascimento anterior \xE0 do pai/m\xE3e (${parent.fullName}). Confira as datas.`);
  }
}

// server/features/people/person-create-repository.ts
function buildAddressFields(input) {
  const same = Boolean(input.addressSameAsPrimary);
  return {
    addressSameAsPrimary: same,
    cep: same ? null : input.cep || null,
    street: same ? null : input.street || null,
    number: same ? null : input.number || null,
    complement: same ? null : input.complement || null,
    district: same ? null : input.district || null,
    city: same ? null : input.city || null,
    uf: same ? null : input.uf || null
  };
}
function buildPersonInsertValues(id, input, targetVinculo, isPrimary, civil) {
  return {
    id,
    familyId: input.familyId,
    fullName: input.fullName,
    email: input.email || null,
    taxId: input.taxId || null,
    birthDate: input.birthDate || null,
    civilStatus: civil.civilStatus,
    maritalRegime: civil.maritalRegime,
    exSpouseNote: input.exSpouseNote || null,
    vinculo: targetVinculo,
    parentPersonId: input.parentPersonId || null,
    spouseName: input.spouseName?.trim() || null,
    spouseCpf: input.spouseCpf?.trim() || null,
    isPrimaryContact: isPrimary,
    isDependent: input.isDependent ?? false,
    phone: input.phone || null,
    ...buildAddressFields(input)
  };
}
async function resolveSpouseInheritance(db, input) {
  if (input.vinculo !== "CONJUGE") return { civilStatus: input.civilStatus, maritalRegime: input.maritalRegime };
  await assertConjugeNotDuplicated(input.familyId);
  const titular = await getPrimaryContact(input.familyId);
  if (titular?.spouseName && normalizePersonName(input.fullName) !== normalizePersonName(titular.spouseName)) {
    throw new Error(`O c\xF4njuge cadastrado deve ter o mesmo nome informado no cadastro do titular (\xAB${titular.spouseName}\xBB).`);
  }
  if (titular && !titular.spouseName && input.fullName) {
    await db.update(people).set({ spouseName: input.fullName.trim() }).where(eq15(people.id, titular.id));
  }
  return { civilStatus: input.civilStatus ?? titular?.civilStatus, maritalRegime: input.maritalRegime ?? titular?.maritalRegime };
}
async function validatePersonCreation(input) {
  const issues = collectPersonIssues(input);
  if (issues.length) throw new Error(issues[0].message);
  if (input.vinculo === "NETO" && input.parentPersonId) await assertParentMatches(input.familyId, input.parentPersonId, "FILHO");
  if (input.vinculo === "BISNETO" && input.parentPersonId) await assertParentMatches(input.familyId, input.parentPersonId, "NETO");
  if (input.parentPersonId && input.birthDate) await assertBirthAfterParent(input.familyId, input.parentPersonId, input.birthDate);
  await assertCpfNotDuplicatedInFamily(input.familyId, input.taxId);
}
async function addPersonRecord(input) {
  const db = await requireDatabase();
  const id = createId();
  await validatePersonCreation(input);
  const civil = resolveCivilFields({ ...input, ...await resolveSpouseInheritance(db, input) });
  if (input.isDependent && input.vinculo !== "TITULAR") await assertTitularExistsForDependent(input.familyId);
  await db.transaction(async (tx) => {
    const [existingPrimary] = await tx.select({ id: people.id }).from(people).where(and11(eq15(people.familyId, input.familyId), eq15(people.isPrimaryContact, true))).limit(1);
    const isTitularVinculo = input.vinculo === "TITULAR" || !input.vinculo;
    const targetVinculo = isTitularVinculo ? "TITULAR" : input.vinculo;
    const isPrimary = Boolean(input.isPrimaryContact) || input.vinculo === "TITULAR" || isTitularVinculo && !existingPrimary;
    if (isPrimary) {
      if (input.taxId) await assertCpfNotUsedByAnotherFamily(input.taxId, input.familyId);
      await tx.update(people).set({ isPrimaryContact: false }).where(eq15(people.familyId, input.familyId));
      if (targetVinculo === "TITULAR") {
        await tx.update(people).set({ vinculo: null }).where(and11(eq15(people.familyId, input.familyId), eq15(people.vinculo, "TITULAR")));
      }
    }
    await tx.insert(people).values(buildPersonInsertValues(id, input, targetVinculo, isPrimary, civil));
    await tx.insert(documents).values(
      computePersonCategories({ vinculo: targetVinculo, civilStatus: civil.civilStatus }).map((category) => ({
        id: createId(),
        familyId: input.familyId,
        entityType: "PESSOA",
        entityId: id,
        category,
        status: "PENDENTE",
        currentVersion: 0,
        createdAt: /* @__PURE__ */ new Date(),
        updatedAt: /* @__PURE__ */ new Date()
      }))
    );
  });
  if (input.isDependent && input.vinculo !== "TITULAR") await syncDependentIrpfStatus(input.familyId);
  return id;
}

// server/features/people/person-legacy-delete.ts
init_schema();
init_database();
import { and as and12, eq as eq16 } from "drizzle-orm";

// server/features/people/person-primary-repository.ts
init_schema();
import { and as and13, eq as eq18, ne as ne4 } from "drizzle-orm";

// server/lib/family-storage-migration.ts
init_schema();
init_database();
import { eq as eq17, inArray as inArray6 } from "drizzle-orm";
async function migrateFamilyStorageFolder(familyId, oldFolder, newFolder) {
  if (oldFolder === newFolder) return { migratedFiles: 0 };
  const db = await requireDatabase();
  const familyDocs = await db.select({ id: documents.id }).from(documents).where(eq17(documents.familyId, familyId));
  const docIds = familyDocs.map((doc) => doc.id);
  if (docIds.length === 0) return { migratedFiles: 0 };
  const versions = await db.select({ id: documentVersions.id, storageKey: documentVersions.storageKey }).from(documentVersions).where(inArray6(documentVersions.documentId, docIds));
  const prefix = `${oldFolder}/`;
  const toMigrate = versions.filter((version) => version.storageKey.startsWith(prefix));
  if (toMigrate.length === 0) return { migratedFiles: 0 };
  await moveFolder(oldFolder, newFolder);
  let migratedCount = 0;
  try {
    for (const version of toMigrate) {
      const newKey = `${newFolder}/${version.storageKey.slice(prefix.length)}`;
      await db.update(documentVersions).set({ storageKey: newKey }).where(eq17(documentVersions.id, version.id));
      migratedCount++;
    }
  } catch {
    try {
      await moveFolder(newFolder, oldFolder);
    } catch {
    }
    throw new Error(`Migra\xE7\xE3o de storage falhou ap\xF3s mover arquivos. ${migratedCount}/${toMigrate.length} registros atualizados. Pasta revertida.`);
  }
  return { migratedFiles: migratedCount };
}

// server/features/people/person-primary-repository.ts
init_family_storage_path();
init_database();
async function setPrimaryContact(input) {
  const db = await requireDatabase();
  let oldFolder = "";
  await db.transaction(async (tx) => {
    const [candidate] = await tx.select({ id: people.id, taxId: people.taxId, familyId: people.familyId }).from(people).where(and13(eq18(people.id, input.personId), eq18(people.familyId, input.familyId))).limit(1);
    if (!candidate) throw new Error("Pessoa n\xE3o encontrada nesta fam\xEDlia.");
    if (candidate.taxId) await assertCpfNotUsedByAnotherFamily(candidate.taxId, input.familyId);
    oldFolder = await resolveFamilyStorageFolder(input.familyId);
    await tx.update(people).set({ isPrimaryContact: false }).where(eq18(people.familyId, input.familyId));
    await tx.update(people).set({ vinculo: null }).where(and13(eq18(people.familyId, input.familyId), eq18(people.vinculo, "TITULAR"), ne4(people.id, input.personId)));
    await tx.update(people).set({ isPrimaryContact: true, vinculo: "TITULAR" }).where(and13(eq18(people.familyId, input.familyId), eq18(people.id, input.personId)));
  });
  const newFolder = await resolveFamilyStorageFolder(input.familyId);
  return migrateFamilyStorageFolder(input.familyId, oldFolder, newFolder);
}

// server/features/people/person-update-repository.ts
init_schema();
import { and as and14, eq as eq19 } from "drizzle-orm";
init_family_storage_path();
init_database();
function buildAddressPatch(input) {
  if (input.addressSameAsPrimary) {
    return { addressSameAsPrimary: true, cep: null, street: null, number: null, complement: null, district: null, city: null, uf: null };
  }
  return {
    addressSameAsPrimary: false,
    cep: input.cep || null,
    street: input.street || null,
    number: input.number || null,
    complement: input.complement || null,
    district: input.district || null,
    city: input.city || null,
    uf: input.uf || null
  };
}
function buildUpdatePayload(input, civil, isDependent) {
  return {
    fullName: input.fullName,
    email: input.email || null,
    taxId: input.taxId || null,
    birthDate: input.birthDate || null,
    civilStatus: civil.civilStatus,
    maritalRegime: civil.maritalRegime,
    exSpouseNote: input.exSpouseNote || null,
    spouseName: input.spouseName?.trim() || null,
    spouseCpf: input.spouseCpf?.trim() || null,
    isDependent,
    phone: input.phone || null,
    ...buildAddressPatch(input)
  };
}
async function assertSpouseNameMatchesTitular(familyId, fullName) {
  const titular = await getPrimaryContact(familyId);
  if (titular?.spouseName && normalizePersonName(fullName) !== normalizePersonName(titular.spouseName)) {
    throw new Error(`O c\xF4njuge cadastrado deve ter o mesmo nome informado no cadastro do titular (\xAB${titular.spouseName}\xBB).`);
  }
}
async function validatePersonUpdate(input, person) {
  const issues = collectPersonIssues({ ...input, vinculo: person.vinculo ?? "" });
  if (issues.length) throw new Error(issues[0].message);
  if (person.parentPersonId && input.birthDate) {
    await assertBirthAfterParent(input.familyId, person.parentPersonId, input.birthDate);
  }
  if (input.taxId && input.taxId !== person.taxId) {
    await assertCpfNotDuplicatedInFamily(input.familyId, input.taxId, input.personId);
  }
  if (person.vinculo === "CONJUGE" && input.fullName) {
    await assertSpouseNameMatchesTitular(input.familyId, input.fullName);
  }
  const isDependent = input.isDependent ?? person.isDependent;
  if (isDependent && person.vinculo !== "TITULAR") await assertTitularExistsForDependent(input.familyId);
  return isDependent;
}
async function updatePersonRecord(input) {
  const db = await requireDatabase();
  const [person] = await db.select().from(people).where(and14(eq19(people.id, input.personId), eq19(people.familyId, input.familyId))).limit(1);
  if (!person) throw new Error("Pessoa n\xE3o encontrada nesta fam\xEDlia.");
  const isDependent = await validatePersonUpdate(input, person);
  const civil = resolveCivilFields({
    vinculo: person.vinculo ?? "",
    civilStatus: input.civilStatus ?? person.civilStatus,
    maritalRegime: input.maritalRegime ?? person.maritalRegime,
    birthDate: input.birthDate
  });
  const needsMigration = Boolean(input.taxId) && input.taxId !== person.taxId && Boolean(person.isPrimaryContact);
  let oldFolder = "";
  await db.transaction(async (tx) => {
    if (needsMigration && input.taxId) {
      await assertCpfNotUsedByAnotherFamily(input.taxId, input.familyId);
      oldFolder = await resolveFamilyStorageFolder(input.familyId);
    }
    await tx.update(people).set(buildUpdatePayload(input, civil, isDependent)).where(eq19(people.id, input.personId));
  });
  const migratedFiles = needsMigration ? (await migrateFamilyStorageFolder(input.familyId, oldFolder, await resolveFamilyStorageFolder(input.familyId))).migratedFiles : 0;
  if (isDependent && person.vinculo !== "TITULAR") await syncDependentIrpfStatus(input.familyId);
  return { personId: input.personId, migratedFiles };
}

// server/features/access/entity-guards.ts
async function assertPersonInFamily(personId, familyId) {
  const person = await getPersonRecord(personId);
  if (!person || person.familyId !== familyId) {
    throw badRequest("A pessoa informada n\xE3o pertence a esta fam\xEDlia.");
  }
  return person;
}

// server/features/audit/audit-repository.ts
init_schema();
init_database();
init_logger();
async function recordAudit(input) {
  const db = await requireDatabase();
  await db.insert(auditLogs).values({
    id: createId(),
    action: input.action,
    entityType: input.entityType,
    entityId: input.entityId,
    actorUserId: input.actorUserId?.toString(),
    familyId: input.familyId,
    metadata: input.metadata ? JSON.stringify(input.metadata) : null
  });
}
async function recordAuditSafe(input) {
  try {
    await recordAudit(input);
  } catch (error) {
    logError("audit.record_failed", {
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      error: error instanceof Error ? error.message : String(error)
    });
  }
}

// server/features/companies/company-repository.ts
init_schema();
import { and as and17, count as count2, eq as eq22, isNotNull, sql as sql6 } from "drizzle-orm";
init_database();

// server/features/companies/company-delete-repository.ts
init_schema();
init_database();
import { and as and15, eq as eq20 } from "drizzle-orm";

// server/features/_shared/transaction.ts
async function runInTransaction(db, operation) {
  if (typeof db.transaction === "function") {
    return db.transaction(
      operation
    );
  }
  return operation(db);
}

// server/features/companies/company-delete-repository.ts
async function removeCompanyRecord(familyId, companyId) {
  const db = await requireDatabase();
  return runInTransaction(db, async (tx) => {
    const [company] = await tx.select().from(companies).where(and15(eq20(companies.id, companyId), eq20(companies.familyId, familyId))).limit(1);
    if (!company) throw notFound("Sociedade n\xE3o encontrada nesta fam\xEDlia.");
    const [owner] = await tx.select({ id: propertyOwners.id }).from(propertyOwners).where(eq20(propertyOwners.companyId, companyId)).limit(1);
    if (owner) {
      throw conflict(
        "N\xE3o \xE9 poss\xEDvel excluir: a sociedade \xE9 titular de im\xF3vel. Remova a titularidade antes."
      );
    }
    const docsToArchive = await tx.select({ id: documents.id }).from(documents).where(
      and15(
        eq20(documents.familyId, familyId),
        eq20(documents.entityType, "SOCIEDADE"),
        eq20(documents.entityId, companyId)
      )
    );
    if (docsToArchive.length) {
      await tx.update(documents).set({ status: "DISPENSADO" }).where(
        and15(
          eq20(documents.familyId, familyId),
          eq20(documents.entityType, "SOCIEDADE"),
          eq20(documents.entityId, companyId)
        )
      );
    }
    await tx.delete(certidoes).where(
      and15(
        eq20(certidoes.familyId, familyId),
        eq20(certidoes.scope, "SOCIEDADE"),
        eq20(certidoes.subjectId, companyId)
      )
    );
    await tx.delete(companyStakeholders).where(eq20(companyStakeholders.companyId, companyId));
    await tx.delete(companyDetails).where(eq20(companyDetails.companyId, companyId));
    await tx.delete(companies).where(eq20(companies.id, companyId));
    return { archivedDocuments: docsToArchive.length };
  });
}

// server/features/companies/company-stakeholder-repository.ts
init_schema();
import { and as and16, eq as eq21 } from "drizzle-orm";

// server/_shared/advisory-lock.ts
import { sql as sql5 } from "drizzle-orm";
var AdvisoryLockKey = {
  FIRST_ACCESS: 1e3,
  DOCUMENT_UPLOAD: 2e3,
  LWR_CREATE: 3e3,
  STAKEHOLDER_PERCENT: 4e3,
  PROPERTY_OWNER_PERCENT: 5e3,
  COMPANY_DETAILS_UPSERT: 6e3
};
function hashString(input) {
  let hash = 0;
  for (let index2 = 0; index2 < input.length; index2++) {
    hash = (hash << 5) - hash + input.charCodeAt(index2);
    hash |= 0;
  }
  return Math.abs(hash);
}
async function withAdvisoryLock(dbOrPromise, lockName, discriminator, operation) {
  const db = dbOrPromise instanceof Promise ? await dbOrPromise : dbOrPromise;
  const key = AdvisoryLockKey[lockName];
  const disc = typeof discriminator === "string" ? hashString(discriminator) : discriminator;
  if (typeof db.transaction !== "function") {
    return operation(db);
  }
  return db.transaction(async (tx) => {
    if (typeof tx.execute !== "function") {
      return operation(tx);
    }
    const lockResult = await tx.execute(sql5`
      SELECT pg_try_advisory_xact_lock(${key}, ${disc}) as acquired
    `);
    const lockRows = Array.isArray(lockResult) ? lockResult : lockResult?.rows ?? [];
    if (!lockRows[0]?.acquired) {
      throw conflict("Opera\xE7\xE3o concorrente em andamento. Tente novamente.");
    }
    return operation(tx);
  });
}

// server/features/companies/company-stakeholder-repository.ts
init_database();
var PCT_EPSILON = 1e-3;
var totalPercentage = (rows) => rows.reduce((sum, row) => sum + Number(row.percentage ?? 0), 0);
function normalizeName(name) {
  return (name ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toLocaleLowerCase("pt-BR").replace(/\s+/g, " ");
}
function assertStakeholderRules(existing, personId, externalName, percentage) {
  if (!personId && !externalName) throw badRequest("Informe um membro da fam\xEDlia ou o nome do n\xE3o-membro.");
  if (personId && existing.some((row) => row.personId === personId)) {
    throw conflict("Este membro j\xE1 participa da sociedade.");
  }
  if (externalName && existing.some((row) => normalizeName(row.externalName) === normalizeName(externalName))) {
    throw conflict("Este n\xE3o-membro j\xE1 participa da sociedade.");
  }
  const currentTotal = totalPercentage(existing);
  if (currentTotal + percentage > 100 + PCT_EPSILON) {
    throw badRequest(`A soma das participa\xE7\xF5es n\xE3o pode passar de 100% (atual ${currentTotal}%).`);
  }
}
async function listStakeholderRecords(companyId) {
  const db = await requireDatabase();
  return db.select().from(companyStakeholders).where(eq21(companyStakeholders.companyId, companyId));
}
async function createStakeholderRecord(input) {
  return withAdvisoryLock(requireDatabase(), "STAKEHOLDER_PERCENT", input.companyId, async (tx) => {
    const id = createId();
    const externalName = input.externalName?.trim() || null;
    const existing = await tx.select().from(companyStakeholders).where(eq21(companyStakeholders.companyId, input.companyId));
    assertStakeholderRules(existing, input.personId ?? null, externalName, input.percentage);
    const externalCpf = input.externalCpf ? normalizarCpf(input.externalCpf) : null;
    await tx.insert(companyStakeholders).values({
      id,
      companyId: input.companyId,
      personId: input.personId ?? null,
      externalName,
      externalCpf,
      percentage: input.percentage.toFixed(2)
    });
    return id;
  });
}
async function updateStakeholderRecord(input) {
  return withAdvisoryLock(requireDatabase(), "STAKEHOLDER_PERCENT", input.companyId, async (tx) => {
    const [stakeholder] = await tx.select().from(companyStakeholders).where(eq21(companyStakeholders.id, input.stakeholderId)).limit(1);
    if (!stakeholder || stakeholder.companyId !== input.companyId) throw notFound("Participa\xE7\xE3o n\xE3o encontrada.");
    const others = await tx.select().from(companyStakeholders).where(eq21(companyStakeholders.companyId, input.companyId));
    const remaining = others.filter((row) => row.id !== input.stakeholderId);
    const personId = input.personId !== void 0 ? input.personId : stakeholder.personId;
    const externalName = input.externalName !== void 0 ? input.externalName.trim() || null : stakeholder.externalName;
    const externalCpf = input.externalCpf !== void 0 ? input.externalCpf ? normalizarCpf(input.externalCpf) : null : stakeholder.externalCpf;
    const percentage = input.percentage ?? Number(stakeholder.percentage);
    assertStakeholderRules(remaining, personId, externalName, percentage);
    await tx.update(companyStakeholders).set({ personId, externalName, externalCpf, percentage: percentage.toFixed(2) }).where(eq21(companyStakeholders.id, input.stakeholderId));
  });
}
async function removeStakeholderRecord(input) {
  const db = await requireDatabase();
  const [removed] = await db.delete(companyStakeholders).where(and16(eq21(companyStakeholders.id, input.stakeholderId), eq21(companyStakeholders.companyId, input.companyId))).returning({ id: companyStakeholders.id, companyId: companyStakeholders.companyId });
  if (!removed || removed.companyId !== input.companyId) throw notFound("Participa\xE7\xE3o n\xE3o encontrada.");
  return removed.id;
}

// server/features/companies/company-repository.ts
function normalizeTaxNumber(value) {
  return onlyDigits(value ?? "") || null;
}
async function createCompanyRecord(input) {
  const db = await requireDatabase();
  const id = createId();
  const taxNumber = normalizeTaxNumber(input.taxNumber);
  if (taxNumber) {
    const sameFamily = await db.select({ id: companies.id, taxNumber: companies.taxNumber }).from(companies).where(eq22(companies.familyId, input.familyId));
    if (sameFamily.some((row) => normalizeTaxNumber(row.taxNumber) === taxNumber)) {
      throw conflict("J\xE1 existe uma sociedade com este CNPJ nesta fam\xEDlia.");
    }
  }
  await db.insert(companies).values({ ...input, id, taxNumber });
  return id;
}
async function getCompanyRecord(companyId) {
  const db = await requireDatabase();
  const [result] = await db.select().from(companies).where(eq22(companies.id, companyId)).limit(1);
  return result ?? null;
}
var EMPTY_PROPERTY_LINK = { propertyCount: 0, propertyValue: 0 };
async function listCompanyPropertyLinks(familyId) {
  const db = await requireDatabase();
  const rows = await db.select({
    companyId: propertyOwners.companyId,
    propertyCount: count2(propertyOwners.id),
    propertyValue: sql6`sum(${properties.marketValue} * ${propertyOwners.ownershipPercentage} / 100)`
  }).from(propertyOwners).innerJoin(properties, eq22(properties.id, propertyOwners.propertyId)).where(and17(eq22(properties.familyId, familyId), isNotNull(propertyOwners.companyId))).groupBy(propertyOwners.companyId);
  const links = /* @__PURE__ */ new Map();
  for (const row of rows) {
    if (!row.companyId) continue;
    links.set(row.companyId, {
      propertyCount: Number(row.propertyCount ?? 0),
      propertyValue: toNumberOrNull(row.propertyValue) ?? 0
    });
  }
  return links;
}
async function getCompanyPropertyLink(familyId, companyId) {
  const links = await listCompanyPropertyLinks(familyId);
  return links.get(companyId) ?? EMPTY_PROPERTY_LINK;
}
async function listCompanyRecords(familyId) {
  const db = await requireDatabase();
  const rows = await db.select({
    id: companies.id,
    familyId: companies.familyId,
    legalName: companies.legalName,
    taxNumber: companies.taxNumber,
    isOffshore: companies.isOffshore,
    createdAt: companies.createdAt,
    updatedAt: companies.updatedAt,
    taxRegime: companyDetails.taxRegime,
    capitalSocial: companyDetails.capitalSocial,
    shareQuantity: companyDetails.shareQuantity,
    equity: companyDetails.equity,
    cashAndEquivalents: companyDetails.cashAndEquivalents,
    inventory: companyDetails.inventory,
    accountsReceivable: companyDetails.accountsReceivable,
    investments: companyDetails.investments,
    fixedAssets: companyDetails.fixedAssets,
    retainedEarnings: companyDetails.retainedEarnings,
    taxLiabilities: companyDetails.taxLiabilities,
    laborLiabilities: companyDetails.laborLiabilities,
    financing: companyDetails.financing,
    notes: companyDetails.notes
  }).from(companies).leftJoin(companyDetails, eq22(companyDetails.companyId, companies.id)).where(eq22(companies.familyId, familyId));
  const propertyLinks = await listCompanyPropertyLinks(familyId);
  return rows.map((row) => ({ ...row, ...propertyLinks.get(row.id) ?? EMPTY_PROPERTY_LINK }));
}

// server/features/companies/company-types.ts
import { z as z10 } from "zod";
var companyInputSchema = z10.object({
  familyId: z10.string().min(1),
  legalName: z10.string().min(3).max(180),
  taxNumber: z10.string().max(20).optional(),
  isOffshore: z10.boolean().default(false)
}).superRefine((input, ctx) => {
  const taxNumber = input.taxNumber?.trim() || null;
  if (input.isOffshore) {
    if (taxNumber) {
      ctx.addIssue({
        code: z10.ZodIssueCode.custom,
        path: ["taxNumber"],
        message: "Sociedade offshore n\xE3o possui CNPJ."
      });
    }
    return;
  }
  if (!taxNumber) {
    ctx.addIssue({
      code: z10.ZodIssueCode.custom,
      path: ["taxNumber"],
      message: "Informe o CNPJ da sociedade nacional."
    });
    return;
  }
  if (!isCnpjValido(taxNumber)) {
    ctx.addIssue({
      code: z10.ZodIssueCode.custom,
      path: ["taxNumber"],
      message: "CNPJ inv\xE1lido."
    });
  }
});
var removeCompanySchema = z10.object({
  familyId: z10.string().min(1),
  companyId: z10.string().min(1)
});

// server/features/companies/company-stakeholder.ts
import { z as z11 } from "zod";
var optionalCpf = z11.string().nullish().transform((raw2) => raw2 === void 0 ? void 0 : raw2 ? normalizarCpf(raw2) : null).refine((raw2) => raw2 === void 0 || raw2 === null || isCpfValido(raw2), "CPF inv\xE1lido.").optional();
var stakeholderInputSchema = z11.object({
  companyId: z11.string().min(1),
  // Sócio membro da família (people) OU não-membro informado em externalName.
  personId: z11.string().min(1).optional(),
  externalName: z11.string().min(2).max(160).optional(),
  externalCpf: optionalCpf,
  percentage: z11.number().min(0).max(100)
}).refine((input) => Boolean(input.personId || input.externalName?.trim()), {
  message: "Informe um membro da fam\xEDlia ou o nome do n\xE3o-membro.",
  path: ["personId"]
});
var stakeholderUpdateSchema = z11.object({
  companyId: z11.string().min(1),
  stakeholderId: z11.string().min(1),
  personId: z11.string().min(1).optional(),
  externalName: z11.string().min(2).max(160).optional(),
  externalCpf: optionalCpf,
  percentage: z11.number().min(0).max(100).optional()
}).refine(
  (input) => input.percentage !== void 0 || input.personId !== void 0 || input.externalName !== void 0 || input.externalCpf !== void 0,
  { message: "Nada para atualizar.", path: ["percentage"] }
);
var stakeholderDeleteSchema = z11.object({
  companyId: z11.string().min(1),
  stakeholderId: z11.string().min(1)
});

// server/features/companies/brasilapi-client.ts
var BRASIL_API_TIMEOUT_MS = 6e3;
var BRASIL_API_BASE_URL = "https://brasilapi.com.br/api/cnpj/v1";
var HTTP_USER_AGENT = "LWOS-App/1.0 (Family Office Platform; contato@lucathi.com.br)";
async function fetchCompanyByCnpj(rawCnpj) {
  const digits = rawCnpj.replace(/\D/g, "");
  if (digits.length !== 14) {
    return null;
  }
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), BRASIL_API_TIMEOUT_MS);
  try {
    const response = await fetch(`${BRASIL_API_BASE_URL}/${digits}`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "User-Agent": HTTP_USER_AGENT
      },
      signal: controller.signal
    });
    if (!response.ok) {
      return null;
    }
    const payload = await response.json();
    return payload && payload.cnpj ? payload : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

// server/features/companies/brasilapi-mapper.ts
init_uf();
function resolveSocietaryType(code, desc14) {
  const text3 = (desc14 ?? "").toUpperCase();
  if (code === 2062 || text3.includes("LIMITADA") || text3.includes("LTDA")) return "LTDA";
  if (code === 2046 || code === 2054 || text3.includes("ANONIMA") || text3.includes("AN\xD4NIMA")) return "SA";
  if (text3.includes("CONTA DE PARTICIP") || text3.includes("SCP")) return "SCP";
  return null;
}
function formatSede(payload) {
  const streetLine = payload.descricao_tipo_de_logradouro ? `${payload.descricao_tipo_de_logradouro} ${payload.logradouro ?? ""}`.trim() : payload.logradouro;
  const cityLine = payload.municipio && payload.uf ? `${payload.municipio}/${payload.uf}` : payload.municipio;
  const parts = [
    streetLine,
    payload.numero ? `n\xBA ${payload.numero}` : null,
    payload.complemento,
    payload.bairro,
    cityLine,
    payload.cep ? `CEP ${payload.cep}` : null
  ].filter(Boolean);
  return parts.length ? parts.join(", ").slice(0, 160) : null;
}
function isAdminRole(qual) {
  const upper = (qual ?? "").toUpperCase();
  return upper.includes("ADMINISTRA") || upper.includes("DIRETOR") || upper.includes("PRESIDENTE");
}
function extractAdministrators(qsa) {
  if (!qsa?.length) return [null, null];
  const admins = qsa.filter((partner) => Boolean(partner.nome_socio?.trim()) && isAdminRole(partner.qualificacao_socio)).map((partner) => partner.nome_socio.trim().slice(0, 120));
  const fallback = qsa.filter((partner) => Boolean(partner.nome_socio?.trim())).map((partner) => partner.nome_socio.trim().slice(0, 120));
  const pool = admins.length ? admins : fallback;
  return [pool[0] ?? null, pool[1] ?? null];
}
function trimSlice(value, limit) {
  const text3 = value ? String(value).trim() : "";
  return text3 ? text3.slice(0, limit) : null;
}
function mapAddress(payload) {
  const rawStreet = [payload.descricao_tipo_de_logradouro, payload.logradouro].filter(Boolean).join(" ").trim();
  const digitsCep = payload.cep ? String(payload.cep).replace(/\D/g, "").slice(0, 8) : "";
  return {
    uf: payload.uf && UFS.includes(payload.uf) ? payload.uf : null,
    sede: formatSede(payload),
    cep: digitsCep || null,
    street: rawStreet ? rawStreet.slice(0, 160) : null,
    number: trimSlice(payload.numero, 20),
    complement: trimSlice(payload.complemento, 80),
    district: trimSlice(payload.bairro, 80),
    city: trimSlice(payload.municipio, 120)
  };
}
function mapBrasilApiToCompanyData(payload) {
  const societaryType = resolveSocietaryType(payload.codigo_natureza_juridica, payload.natureza_juridica);
  const isSimples = payload.opcao_pelo_simples === true && societaryType !== "SA";
  const [administrator1, administrator2] = extractAdministrators(payload.qsa);
  const stakeholders = (payload.qsa ?? []).map((partner) => partner.nome_socio?.trim()).filter((name) => Boolean(name)).map((name) => ({ name: name.slice(0, 160), percentage: 0 }));
  return {
    legalName: trimSlice(payload.razao_social, 180),
    ...mapAddress(payload),
    societaryType,
    taxRegime: isSimples ? "SIMPLES_NACIONAL" : null,
    corporatePurpose: trimSlice(payload.cnae_fiscal_descricao, 4e3),
    capitalSocial: typeof payload.capital_social === "number" ? payload.capital_social : null,
    administrator1,
    administrator2,
    stakeholders
  };
}

// server/features/documents/document-requirements.ts
init_schema();
import { and as and18, eq as eq24, inArray as inArray8 } from "drizzle-orm";

// shared/domain/balance-documents.ts
var COMPANY_BALANCE_CATEGORIES = [
  "Balan\xE7o Fechado",
  "Balancete Atualizado"
];
var OFFSHORE_BALANCE_CATEGORY = "Balance Sheet";
var BALANCE_DOCUMENT_CATEGORIES = [
  ...COMPANY_BALANCE_CATEGORIES,
  OFFSHORE_BALANCE_CATEGORY
];
function requiresReferenceDate(document) {
  return document.entityType === "SOCIEDADE" && BALANCE_DOCUMENT_CATEGORIES.includes(document.category ?? "");
}

// server/features/documents/document-requirements.ts
init_database();

// server/features/documents/document-family-reconcile.ts
init_schema();
init_database();
import { eq as eq23, inArray as inArray7 } from "drizzle-orm";
async function reconcileFamilyDocumentRequirements(familyId) {
  const db = await requireDatabase();
  const [peopleRows, propertyRows, companyRows] = await Promise.all([
    db.select({ id: people.id, vinculo: people.vinculo, civilStatus: people.civilStatus }).from(people).where(eq23(people.familyId, familyId)),
    db.select({ id: properties.id, kind: properties.kind, hasRegistration: properties.hasRegistration }).from(properties).where(eq23(properties.familyId, familyId)),
    db.select({ id: companies.id, isOffshore: companies.isOffshore }).from(companies).where(eq23(companies.familyId, familyId))
  ]);
  const detailRows = companyRows.length ? await db.select({ companyId: companyDetails.companyId, societaryType: companyDetails.societaryType }).from(companyDetails).where(inArray7(companyDetails.companyId, companyRows.map((row) => row.id))) : [];
  const societaryByCompany = new Map(detailRows.map((row) => [row.companyId, row.societaryType]));
  let created = 0;
  let removed = 0;
  const reconcile = async (input) => {
    const result = await reconcileEntityDocuments({ familyId, ...input });
    created += result.created;
    removed += result.removed;
  };
  for (const person of peopleRows) {
    await reconcile({
      entityType: "PESSOA",
      entityId: person.id,
      categories: computePersonCategories({ vinculo: person.vinculo, civilStatus: person.civilStatus })
    });
  }
  for (const property of propertyRows) {
    await reconcile({ entityType: "IMOVEL", entityId: property.id, categories: computePropertyCategories(property) });
  }
  for (const company of companyRows) {
    await reconcile({
      entityType: "SOCIEDADE",
      entityId: company.id,
      categories: computeCompanyCategories({
        isOffshore: company.isOffshore,
        societaryType: societaryByCompany.get(company.id) ?? null
      })
    });
  }
  return { created, removed };
}

// server/features/documents/document-requirements.ts
var COMPANY_LTD_CATEGORIES = [
  "Comprovante de Inscri\xE7\xE3o no CNPJ",
  "Contrato Social Consolidado",
  ...COMPANY_BALANCE_CATEGORIES,
  "Acordo de S\xF3cios",
  "Livro Raz\xE3o do Imobilizado"
];
var COMPANY_SA_EXTRA_CATEGORIES = [
  "Livro de Registro de A\xE7\xF5es Nominativas",
  "Livro de Transfer\xEAncia de A\xE7\xF5es"
];
var COMPANY_OFFSHORE_CATEGORIES = [
  "Certificate of Incorporation",
  "Memorandum & Articles of Association",
  "Register of Members",
  "Register of Directors",
  "Share Certificate(s)",
  "Certificate of Good Standing",
  "Balance Sheet"
];
function computePropertyCategories(property) {
  const registrationDoc = property.hasRegistration === false ? "Escritura ou contrato de compra e venda" : "Matr\xEDcula atualizada";
  if (property.kind === "RURAL") return ["ITR", registrationDoc, "CAR", "CCIR"];
  if (property.kind === "URBANO") return ["IPTU", registrationDoc];
  return [registrationDoc, "IPTU ou ITR"];
}
function computeCompanyCategories(company) {
  if (company.isOffshore) return [...COMPANY_OFFSHORE_CATEGORIES];
  if (company.societaryType === "SA") return [...COMPANY_LTD_CATEGORIES, ...COMPANY_SA_EXTRA_CATEGORIES];
  return [...COMPANY_LTD_CATEGORIES];
}
async function reconcileEntityDocuments(input) {
  const db = await requireDatabase();
  return runInTransaction(db, async (tx) => {
    const existing = await tx.select({ id: documents.id, category: documents.category, status: documents.status, currentVersion: documents.currentVersion }).from(documents).where(and18(eq24(documents.familyId, input.familyId), eq24(documents.entityType, input.entityType), eq24(documents.entityId, input.entityId)));
    const required = Array.from(new Set(input.categories));
    const known = new Set(existing.map((row) => row.category));
    const missing = required.filter((category) => !known.has(category));
    if (missing.length) {
      const now = /* @__PURE__ */ new Date();
      await tx.insert(documents).values(
        missing.map((category) => ({
          id: createId(),
          familyId: input.familyId,
          entityType: input.entityType,
          entityId: input.entityId,
          category,
          status: "PENDENTE",
          currentVersion: 0,
          createdAt: now,
          updatedAt: now
        }))
      );
    }
    const requiredSet = new Set(required);
    const staleIds = existing.filter((row) => !requiredSet.has(row.category) && row.status === "PENDENTE" && row.currentVersion === 0).map((row) => row.id);
    if (staleIds.length) {
      await tx.delete(documents).where(inArray8(documents.id, staleIds));
    }
    return { created: missing.length, removed: staleIds.length };
  });
}

// server/features/companies/company-details-repository.ts
init_schema();
import { eq as eq25 } from "drizzle-orm";
init_database();
function detailValues(fields) {
  const text3 = (value) => value ?? null;
  const amount = (value) => value === void 0 || value === null ? null : value.toFixed(2);
  return {
    nire: text3(fields.nire),
    uf: fields.uf ?? null,
    sede: text3(fields.sede),
    cep: text3(fields.cep),
    street: text3(fields.street),
    number: text3(fields.number),
    complement: text3(fields.complement),
    district: text3(fields.district),
    city: text3(fields.city),
    societaryType: fields.societaryType ?? null,
    taxRegime: fields.taxRegime ?? null,
    corporatePurpose: text3(fields.corporatePurpose),
    capitalSocial: amount(fields.capitalSocial),
    shareQuantity: amount(fields.shareQuantity),
    administrator1PersonId: text3(fields.administrator1PersonId),
    administrator2PersonId: text3(fields.administrator2PersonId),
    administrator1: text3(fields.administrator1),
    administrator2: text3(fields.administrator2),
    equity: amount(fields.equity),
    cashAndEquivalents: amount(fields.cashAndEquivalents),
    inventory: amount(fields.inventory),
    accountsReceivable: amount(fields.accountsReceivable),
    investments: amount(fields.investments),
    fixedAssets: amount(fields.fixedAssets),
    retainedEarnings: amount(fields.retainedEarnings),
    taxLiabilities: amount(fields.taxLiabilities),
    laborLiabilities: amount(fields.laborLiabilities),
    financing: amount(fields.financing),
    estimatedMarketValue: amount(fields.estimatedMarketValue),
    companyNumber: text3(fields.companyNumber),
    jurisdiction: fields.jurisdiction ?? null,
    residentAgent: text3(fields.residentAgent),
    notes: text3(fields.notes)
  };
}
async function getCompanyDetailsRecord(companyId) {
  const db = await requireDatabase();
  const [result] = await db.select().from(companyDetails).where(eq25(companyDetails.companyId, companyId)).limit(1);
  return result ?? null;
}
function presentFields(fields) {
  const values = detailValues(fields);
  const sent = fields;
  return Object.fromEntries(Object.entries(values).filter(([key]) => sent[key] !== void 0));
}
function withEstimatedValue(current, fields) {
  const sent = fields;
  const balance = {};
  for (const key of [...ESTIMATED_VALUE_ASSET_KEYS, ...ESTIMATED_VALUE_LIABILITY_KEYS]) {
    balance[key] = sent[key] !== void 0 ? sent[key] : current?.[key];
  }
  return { ...fields, estimatedMarketValue: computeEstimatedValue(balance) };
}
async function upsertCompanyDetailsRecord(input) {
  await withAdvisoryLock(
    requireDatabase(),
    "COMPANY_DETAILS_UPSERT",
    input.companyId,
    async (tx) => {
      const [current] = await tx.select().from(companyDetails).where(eq25(companyDetails.companyId, input.companyId)).limit(1);
      const fields = withEstimatedValue(
        current ?? null,
        input.fields
      );
      const values = detailValues(fields);
      const now = /* @__PURE__ */ new Date();
      await tx.insert(companyDetails).values({ id: createId(), companyId: input.companyId, ...values, createdAt: now, updatedAt: now }).onConflictDoUpdate({
        target: companyDetails.companyId,
        set: { ...presentFields(fields), updatedAt: now }
      });
    }
  );
}
function computePerShare(input) {
  const quantity = Number(input.shareQuantity ?? 0);
  const perShare = (amount) => {
    if (!Number.isFinite(quantity) || quantity <= 0) return null;
    return round2(Number(amount ?? 0) / quantity);
  };
  return {
    contabil: perShare(input.capitalSocial),
    patrimonial: perShare(input.equity),
    mercado: perShare(input.estimatedMarketValue)
  };
}

// server/features/companies/company-create-service.ts
async function syncApiDetailsAndStakeholders(familyId, companyId, mapped) {
  try {
    await upsertCompanyDetailsRecord({
      companyId,
      fields: {
        uf: mapped.uf,
        sede: mapped.sede,
        cep: mapped.cep,
        street: mapped.street,
        number: mapped.number,
        complement: mapped.complement,
        district: mapped.district,
        city: mapped.city,
        societaryType: mapped.societaryType,
        taxRegime: mapped.taxRegime,
        corporatePurpose: mapped.corporatePurpose,
        capitalSocial: mapped.capitalSocial,
        administrator1: mapped.administrator1,
        administrator2: mapped.administrator2
      }
    });
    if (!mapped.stakeholders.length) return;
    const people2 = await listPeopleByFamily(familyId) ?? [];
    for (const stakeholder of mapped.stakeholders) {
      try {
        const match = people2.find((person) => normalizeName(person.fullName) === normalizeName(stakeholder.name));
        await createStakeholderRecord({
          companyId,
          personId: match?.id,
          externalName: match ? void 0 : stakeholder.name,
          percentage: 0
        });
      } catch {
      }
    }
  } catch {
  }
}
async function createCompanyWithIntegration(userId, input) {
  const apiPayload = !input.isOffshore && input.taxNumber ? await fetchCompanyByCnpj(input.taxNumber) : null;
  const mapped = apiPayload ? mapBrasilApiToCompanyData(apiPayload) : null;
  const fromApi = Boolean(apiPayload);
  const companyId = await createCompanyRecord({
    ...input,
    legalName: mapped?.legalName || input.legalName
  });
  if (mapped) await syncApiDetailsAndStakeholders(input.familyId, companyId, mapped);
  if (!input.isOffshore) {
    await ensureCertidoesForSubject({ familyId: input.familyId, scope: "SOCIEDADE", subjectId: companyId });
  }
  const reconciled = await reconcileEntityDocuments({
    familyId: input.familyId,
    entityType: "SOCIEDADE",
    entityId: companyId,
    categories: computeCompanyCategories({ isOffshore: input.isOffshore, societaryType: mapped?.societaryType ?? null })
  });
  await recordAudit({
    action: "SOCIEDADE_CRIADA",
    entityType: "SOCIEDADE",
    entityId: companyId,
    actorUserId: userId,
    familyId: input.familyId,
    metadata: { isOffshore: input.isOffshore, requirements: reconciled.created, fromApi }
  });
  return { companyId, fromApi };
}

// server/features/companies/company-details.ts
init_schema();
init_uf();
import { z as z13 } from "zod";

// shared/validation/dinheiro-schema.ts
import { z as z12 } from "zod";
var MENSAGEM_FAIXA = "Valor fora da faixa permitida (0 a 9.999.999.999.999,99).";
var dinheiroSchema = z12.number().finite().min(0, MENSAGEM_FAIXA).max(MAX_DINHEIRO, MENSAGEM_FAIXA);
var quantidadeQuotasSchema = z12.number().finite().int("A quantidade de quotas/a\xE7\xF5es deve ser um n\xFAmero inteiro.").positive("A quantidade de quotas/a\xE7\xF5es deve ser maior que zero.").max(MAX_DINHEIRO, MENSAGEM_FAIXA);

// server/features/companies/company-details.ts
var text2 = (max) => z13.string().max(max, `M\xE1ximo de ${max} caracteres.`).transform((value) => value.trim() || null).nullish();
var money = dinheiroSchema.nullish();
var companyDetailsFieldsSchema = z13.object({
  nire: text2(20),
  uf: z13.enum(UFS).nullish(),
  sede: text2(160),
  cep: z13.string().max(8).transform((raw2) => raw2.replace(/\D/g, "") || null).nullish(),
  street: text2(160),
  number: text2(20),
  complement: text2(80),
  district: text2(80),
  city: text2(120),
  societaryType: z13.enum(societaryTypeValues).nullish(),
  taxRegime: z13.enum(taxRegimeValues).nullish(),
  corporatePurpose: text2(4e3),
  capitalSocial: money,
  shareQuantity: quantidadeQuotasSchema.nullish(),
  administrator1PersonId: text2(36),
  administrator2PersonId: text2(36),
  administrator1: text2(120),
  administrator2: text2(120),
  equity: money,
  cashAndEquivalents: money,
  inventory: money,
  accountsReceivable: money,
  investments: money,
  fixedAssets: money,
  retainedEarnings: money,
  taxLiabilities: money,
  laborLiabilities: money,
  financing: money,
  // Ignorado no servidor: o valor estimado é derivado do balanço ao salvar
  // (shared/domain/company-valuation.ts). Mantido aqui só por compatibilidade.
  estimatedMarketValue: money,
  companyNumber: text2(60),
  jurisdiction: z13.enum(companyJurisdictionValues).nullish(),
  residentAgent: text2(120),
  notes: text2(8e3)
}).superRefine((fields, ctx) => {
  if (fields.societaryType === "SA" && fields.taxRegime === "SIMPLES_NACIONAL") {
    ctx.addIssue({
      code: z13.ZodIssueCode.custom,
      path: ["taxRegime"],
      message: "S.A. n\xE3o pode optar pelo Simples Nacional (LC 123/2006, art. 3\xBA, \xA74\xBA)."
    });
  }
});
var companyDetailsIdSchema = z13.object({
  companyId: z13.string().min(1, "Informe a sociedade.")
});
var companyDetailsUpsertSchema = companyDetailsIdSchema.extend({
  fields: companyDetailsFieldsSchema
});

// server/features/companies/company-details-procedures.ts
async function requireCompany(companyId) {
  const company = await getCompanyRecord(companyId);
  if (!company) throw notFound("Sociedade n\xE3o encontrada.");
  return company;
}
var companyDetailsProcedures = {
  getDetails: protectedProcedure.input(companyDetailsIdSchema).query(async ({ ctx, input }) => {
    const company = await requireCompany(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    const [details, stakeholders, certidoes2, people2, propertyLink] = await Promise.all([
      getCompanyDetailsRecord(company.id).catch(() => null),
      listStakeholderRecords(company.id).catch(() => []),
      listCertidaoRecords(company.familyId).catch(() => []),
      listPeopleByFamily(company.familyId).catch(() => []),
      getCompanyPropertyLink(company.familyId, company.id).catch(() => ({ propertyCount: 0, propertyValue: 0 }))
    ]);
    const names = new Map(people2.map((person) => [person.id, person.fullName]));
    return {
      company: { id: company.id, legalName: company.legalName, taxNumber: company.taxNumber, isOffshore: company.isOffshore },
      details,
      propertyCount: propertyLink.propertyCount,
      propertyValue: propertyLink.propertyValue,
      stakeholders: stakeholders.map((stakeholder) => ({
        ...stakeholder,
        displayName: stakeholder.externalName ?? (stakeholder.personId ? names.get(stakeholder.personId) ?? null : null)
      })),
      certidoes: certidoes2.filter((row) => row.scope === "SOCIEDADE" && row.subjectId === company.id),
      perShare: computePerShare(details ?? {}),
      people: people2.map((person) => ({ id: person.id, fullName: person.fullName }))
    };
  }),
  upsertDetails: protectedProcedure.input(companyDetailsUpsertSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_UPSERT_DETAILS);
    const company = await requireCompany(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    if (input.fields.administrator1PersonId) await assertPersonInFamily(input.fields.administrator1PersonId, company.familyId);
    if (input.fields.administrator2PersonId) await assertPersonInFamily(input.fields.administrator2PersonId, company.familyId);
    if (company.isOffshore) {
      if (!input.fields.jurisdiction) throw badRequest("Informe a jurisdi\xE7\xE3o da sociedade offshore.");
      if (!input.fields.companyNumber) throw badRequest("Informe o identificador estrangeiro (company number).");
      if (input.fields.taxRegime) throw badRequest("Sociedade offshore n\xE3o usa regime tribut\xE1rio brasileiro.");
    }
    await upsertCompanyDetailsRecord({ companyId: company.id, fields: input.fields });
    const { created, removed } = await reconcileEntityDocuments({
      familyId: company.familyId,
      entityType: "SOCIEDADE",
      entityId: company.id,
      categories: computeCompanyCategories({ isOffshore: company.isOffshore, societaryType: input.fields.societaryType ?? null })
    });
    await recordAudit({
      action: "DETALHES_HOLDING_SALVOS",
      entityType: "SOCIEDADE",
      entityId: company.id,
      actorUserId: user.id,
      familyId: company.familyId,
      metadata: { isOffshore: company.isOffshore, capitalSocial: input.fields.capitalSocial ?? 0, requirementsCreated: created, requirementsRemoved: removed }
    });
    return { success: true };
  })
};

// server/features/companies/company-router.ts
async function requireCompanyFamily(companyId) {
  const company = await getCompanyRecord(companyId);
  if (!company) throw notFound("Sociedade n\xE3o encontrada.");
  return company;
}
var companyRouter = router({
  lookupCnpj: protectedProcedure.input(z14.object({ cnpj: z14.string().min(14) })).query(async ({ input }) => {
    const apiPayload = await fetchCompanyByCnpj(input.cnpj);
    return apiPayload ? mapBrasilApiToCompanyData(apiPayload) : null;
  }),
  list: protectedProcedure.input(z14.object({ familyId: z14.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return listCompanyRecords(input.familyId);
  }),
  stakeholders: protectedProcedure.input(z14.object({ companyId: z14.string() })).query(async ({ ctx, input }) => {
    const company = await requireCompanyFamily(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    try {
      return await listStakeholderRecords(input.companyId);
    } catch {
      return [];
    }
  }),
  create: protectedProcedure.input(companyInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    return createCompanyWithIntegration(user.id, input);
  }),
  remove: protectedProcedure.input(removeCompanySchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_REMOVE);
    await assertFamilyAccess(ctx, input.familyId);
    const result = await removeCompanyRecord(input.familyId, input.companyId);
    await recordAudit({
      action: "SOCIEDADE_EXCLUIDA",
      entityType: "SOCIEDADE",
      entityId: input.companyId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { archivedDocuments: result.archivedDocuments }
    });
    return result;
  }),
  addStakeholder: protectedProcedure.input(stakeholderInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_ADD_STAKEHOLDER);
    const company = await requireCompanyFamily(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    if (input.personId) await assertPersonInFamily(input.personId, company.familyId);
    const stakeholderId = await createStakeholderRecord(input);
    await recordAudit({
      action: "PARTICIPACAO_SOCIETARIA_REGISTRADA",
      entityType: "SOCIEDADE",
      entityId: input.companyId,
      actorUserId: user.id,
      familyId: company.familyId,
      metadata: { stakeholderId, percentage: input.percentage, personId: input.personId ?? "", externalName: input.externalName ?? "" }
    });
    return { stakeholderId };
  }),
  updateStakeholder: protectedProcedure.input(stakeholderUpdateSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_UPDATE_STAKEHOLDER);
    const company = await requireCompanyFamily(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    if (input.personId) await assertPersonInFamily(input.personId, company.familyId);
    await updateStakeholderRecord(input);
    await recordAudit({
      action: "PARTICIPACAO_SOCIETARIA_ATUALIZADA",
      entityType: "SOCIEDADE",
      entityId: input.companyId,
      actorUserId: user.id,
      familyId: company.familyId,
      metadata: { stakeholderId: input.stakeholderId }
    });
    return { success: true };
  }),
  removeStakeholder: protectedProcedure.input(stakeholderDeleteSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.COMPANY_REMOVE_STAKEHOLDER);
    const company = await requireCompanyFamily(input.companyId);
    await assertFamilyAccess(ctx, company.familyId);
    await removeStakeholderRecord(input);
    await recordAudit({
      action: "PARTICIPACAO_SOCIETARIA_REMOVIDA",
      entityType: "SOCIEDADE",
      entityId: input.companyId,
      actorUserId: user.id,
      familyId: company.familyId,
      metadata: { stakeholderId: input.stakeholderId }
    });
    return { success: true };
  }),
  ...companyDetailsProcedures
});

// server/features/documents/document-router.ts
import { z as z16 } from "zod";

// server/features/documents/document-types.ts
init_schema();
import { z as z15 } from "zod";
var documentEntitySchema = z15.enum(entityTypeValues);
var createDocumentSchema = z15.object({
  familyId: z15.string().min(1),
  entityType: documentEntitySchema,
  entityId: z15.string().min(1),
  category: z15.string().min(2).max(80),
  validUntil: isoDateSchema("Data de validade inv\xE1lida (use AAAA-MM-DD).").optional(),
  /** Data-base do documento (ex.: balanço fechado / balancete). */
  referenceDate: isoDateSchema("Data-base inv\xE1lida (use AAAA-MM-DD).").optional()
});
var uploadVersionSchema = z15.object({
  documentId: z15.string().min(1),
  fileName: z15.string().min(1).max(255),
  mimeType: z15.string().min(1).max(120),
  base64Data: z15.string().min(8).max(8e6),
  /** Data-base do balanço/balancete (obrigatória nesses documentos; ignorada nos demais). */
  referenceDate: isoDateSchema("Data-base inv\xE1lida (use AAAA-MM-DD).").optional()
});
var reviewDocumentSchema = z15.object({
  documentId: z15.string().min(1),
  status: z15.enum(["VALIDADO", "REJEITADO", "NAO_POSSUI"]),
  rejectionReason: z15.string().min(3).max(1e3).optional()
});
var dispenseDocumentSchema = z15.object({
  documentId: z15.string().min(1),
  reason: z15.string().min(3).max(1e3),
  requestedBy: z15.string().optional()
});

// server/features/documents/document-review.ts
init_schema();
init_database();
import { eq as eq27 } from "drizzle-orm";

// server/features/documents/couple-docs.ts
init_schema();
init_database();
import { and as and19, eq as eq26, inArray as inArray9, ne as ne5 } from "drizzle-orm";
async function releaseSpouseCoupleDocs(sourceDocument) {
  if (sourceDocument.entityType !== "PESSOA") return 0;
  if (!isCoupleSharedCategory(sourceDocument.category)) return 0;
  const db = await requireDatabase();
  const [spouse] = await db.select({ id: people.id }).from(people).where(
    and19(
      eq26(people.familyId, sourceDocument.familyId),
      eq26(people.vinculo, "CONJUGE"),
      ne5(people.id, sourceDocument.entityId)
    )
  ).limit(1);
  if (!spouse) return 0;
  const updated = await db.update(documents).set({
    status: "DISPENSADO",
    dispensationReason: "Documento do casal \u2014 apresentado pelo titular (n\xE3o exigido do c\xF4njuge).",
    dispensationRequestedBy: "SISTEMA",
    dispensationApprovedBy: "SISTEMA",
    dispensedAt: /* @__PURE__ */ new Date(),
    rejectionReason: null
  }).where(
    and19(
      eq26(documents.familyId, sourceDocument.familyId),
      eq26(documents.entityType, "PESSOA"),
      eq26(documents.entityId, spouse.id),
      eq26(documents.category, sourceDocument.category),
      eq26(documents.status, "PENDENTE"),
      inArray9(documents.category, [...COUPLE_SHARED_CATEGORIES])
    )
  ).returning({ id: documents.id });
  return updated.length;
}

// server/features/documents/document-review.ts
async function reviewDocumentRecord(input) {
  if (input.status === "REJEITADO" && !input.rejectionReason) {
    throw badRequest("Motivo da rejei\xE7\xE3o \xE9 obrigat\xF3rio.");
  }
  const db = await requireDatabase();
  const document = await getDocumentRecord(input.documentId);
  await db.update(documents).set({
    status: input.status,
    rejectionReason: input.status === "REJEITADO" ? input.rejectionReason : null
  }).where(eq27(documents.id, input.documentId));
  if (document && input.status === "VALIDADO") {
    await releaseSpouseCoupleDocs({
      familyId: document.familyId,
      entityType: document.entityType,
      entityId: document.entityId,
      category: document.category
    });
  }
  if (document && document.entityType === "PESSOA" && document.category === "IRPF") {
    await syncDependentIrpfStatus(document.familyId);
  }
}
async function dispenseDocumentRecord(input) {
  if (!input.reason || input.reason.trim().length < 3) {
    throw badRequest("Justificativa da dispensa \xE9 obrigat\xF3ria.");
  }
  const db = await requireDatabase();
  await db.update(documents).set({
    status: "DISPENSADO",
    dispensationReason: input.reason.trim(),
    dispensationRequestedBy: input.requestedBy,
    dispensationApprovedBy: input.approvedBy,
    dispensedAt: /* @__PURE__ */ new Date()
  }).where(eq27(documents.id, input.documentId));
}

// server/features/documents/document-upload.ts
init_schema();
import { createHash as createHash2 } from "node:crypto";
import { eq as eq28 } from "drizzle-orm";
init_family_storage_path();
init_database();
async function storeDocumentVersion(input) {
  const mimeType = resolveMimeType(input.fileName, input.mimeType);
  if (!ALLOWED_MIME_TYPES.has(mimeType)) throw badRequest("Tipo de arquivo n\xE3o permitido.");
  const document = await getDocumentRecord(input.documentId);
  if (!document) throw notFound("Documento n\xE3o encontrado.");
  await assertIrpfUploadAllowed(document);
  const bytes = Buffer.from(input.base64Data, "base64");
  try {
    assertStorageSize(bytes);
  } catch (error) {
    throw badRequest(error instanceof Error ? error.message : "Arquivo inv\xE1lido ou maior que 5 MB.");
  }
  if (!matchesMimeMagicBytes(bytes, mimeType)) {
    throw badRequest("O conte\xFAdo do arquivo n\xE3o corresponde ao tipo informado.");
  }
  const sha256 = createHash2("sha256").update(bytes).digest("hex");
  const familyFolder = await resolveFamilyStorageFolder(document.familyId);
  return withAdvisoryLock(requireDatabase(), "DOCUMENT_UPLOAD", document.id, async (tx) => {
    const [currentDoc] = await tx.select({ currentVersion: documents.currentVersion }).from(documents).where(eq28(documents.id, document.id)).limit(1);
    if (!currentDoc) throw notFound("Documento n\xE3o encontrado.");
    const versionNumber = currentDoc.currentVersion + 1;
    const relativeKey = `${familyFolder}/${document.id}/v${versionNumber}/${input.fileName}`;
    const stored = await storagePut(relativeKey, bytes, mimeType);
    await tx.insert(documentVersions).values({
      id: createId(),
      documentId: document.id,
      versionNumber,
      originalName: input.fileName,
      mimeType,
      storageKey: stored.key,
      sha256,
      uploadedBy: String(input.userId)
    });
    await tx.update(documents).set({ currentVersion: versionNumber, status: "RECEBIDO_EM_ANALISE", rejectionReason: null }).where(eq28(documents.id, document.id));
    await releaseSpouseCoupleDocs({
      familyId: document.familyId,
      entityType: document.entityType,
      entityId: document.entityId,
      category: document.category
    });
    if (document.entityType === "PESSOA" && document.category === "IRPF") {
      await syncDependentIrpfStatus(document.familyId);
    }
    return { versionNumber, sha256, storageKey: stored.key };
  });
}

// server/features/documents/document-write-procedures.ts
var documentWriteProcedures = {
  uploadVersion: protectedProcedure.input(uploadVersionSchema).mutation(async ({ ctx, input }) => {
    const document = await getDocumentRecord(input.documentId);
    if (!document) throw notFound("Documento n\xE3o encontrado.");
    const user = requirePermission(ctx, Permission.DOCUMENT_UPLOAD_VERSION);
    await assertFamilyAccess(ctx, document.familyId);
    const { referenceDate, ...file } = input;
    const isBalance = requiresReferenceDate(document);
    if (isBalance && !referenceDate) throw badRequest("Informe a data-base do balan\xE7o/balancete.");
    if (isBalance && referenceDate && referenceDate > hoje()) {
      throw badRequest("A data-base n\xE3o pode ser uma data futura.");
    }
    const result = await storeDocumentVersion({ ...file, userId: user.id });
    if (isBalance && referenceDate) await setDocumentReferenceDate(input.documentId, referenceDate);
    await recordAudit({
      action: "VERSAO_DOCUMENTO_ENVIADA",
      entityType: "DOCUMENTO",
      entityId: input.documentId,
      actorUserId: user.id,
      familyId: document.familyId,
      metadata: isBalance && referenceDate ? { version: result.versionNumber, category: document.category, referenceDate } : { version: result.versionNumber }
    });
    return result;
  }),
  review: protectedProcedure.input(reviewDocumentSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.DOCUMENT_REVIEW);
    const document = await getDocumentRecord(input.documentId);
    if (!document) throw notFound("Documento n\xE3o encontrado.");
    await reviewDocumentRecord(input);
    await recordAudit({
      action: `DOCUMENTO_${input.status}`,
      entityType: "DOCUMENTO",
      entityId: input.documentId,
      actorUserId: user.id,
      familyId: document.familyId
    });
    return { success: true };
  }),
  dispense: protectedProcedure.input(dispenseDocumentSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.DOCUMENT_DISPENSE);
    const document = await getDocumentRecord(input.documentId);
    if (!document) throw notFound("Documento n\xE3o encontrado.");
    await dispenseDocumentRecord({
      documentId: input.documentId,
      reason: input.reason,
      requestedBy: input.requestedBy || String(user.id),
      approvedBy: String(user.id)
    });
    await recordAudit({
      action: "DOCUMENTO_DISPENSADO",
      entityType: "DOCUMENTO",
      entityId: input.documentId,
      actorUserId: user.id,
      familyId: document.familyId,
      metadata: { reason: input.reason, requestedBy: input.requestedBy || "SOLICITANTE_NAO_INFORMADO" }
    });
    return { success: true };
  })
};

// server/features/documents/document-router.ts
var documentRouter = router({
  list: protectedProcedure.input(z16.object({ familyId: z16.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return listDocumentRecords(input.familyId);
  }),
  versions: protectedProcedure.input(z16.object({ documentId: z16.string() })).query(async ({ ctx, input }) => {
    const document = await getDocumentRecord(input.documentId);
    if (!document) return [];
    await assertFamilyAccess(ctx, document.familyId);
    return listVersions(input.documentId);
  }),
  create: protectedProcedure.input(createDocumentSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.DOCUMENT_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    const documentId = await findOrCreateDocumentRecord(input);
    await recordAudit({
      action: "DOCUMENTO_CRIADO",
      entityType: "DOCUMENTO",
      entityId: documentId,
      actorUserId: user.id,
      familyId: input.familyId
    });
    return { documentId };
  }),
  generateRequirements: protectedProcedure.input(z16.object({ familyId: z16.string() })).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.DOCUMENT_GENERATE_REQUIREMENTS);
    await assertFamilyAccess(ctx, input.familyId);
    const { created, removed } = await reconcileFamilyDocumentRequirements(input.familyId);
    await recordAudit({
      action: "REQUISITOS_DOCUMENTAIS_GERADOS",
      entityType: "FAMILIA",
      entityId: input.familyId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { created, removed }
    });
    return { created, removed };
  }),
  ...documentWriteProcedures
});

// server/features/families/family-router.ts
init_schema();
import { eq as eq32 } from "drizzle-orm";
import { z as z18 } from "zod";
init_roles();
init_database();

// server/features/alerts/project-alerts-repository.ts
init_schema();
init_database();
import { eq as eq29, inArray as inArray10 } from "drizzle-orm";

// server/features/alerts/project-alert-reasons.ts
function resolveSituation(row, todayIso2) {
  if (row.status === "POSITIVA") return "positiva";
  if (row.status === "SOMENTE_FISICA") return "somente f\xEDsica";
  if (row.status === "PENDENTE") return "pendente";
  if (!row.validUntil) return "";
  const iso2 = String(row.validUntil).slice(0, 10);
  return iso2 < todayIso2 ? `vencida em ${formatDateOnlyBR(iso2)}` : "";
}
function computeSubjectReasons(rows, today = /* @__PURE__ */ new Date()) {
  const todayIso2 = today.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const grouped = {};
  for (const row of rows) {
    const level = certidaoAlertLevel(row.status, row.validUntil, today);
    if (level === "NENHUM") continue;
    const key = subjectAlertKey(row.scope, row.subjectId);
    const typeLabel = row.type ? CERTIDAO_TYPE_LABELS[row.type] ?? row.type : "Certid\xE3o";
    const situation = resolveSituation(row, todayIso2);
    if (!situation) continue;
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push({ level, reason: `${typeLabel} \u2014 ${situation}` });
  }
  const result = {};
  for (const [key, entries2] of Object.entries(grouped)) {
    entries2.sort(
      (left, right) => left.level === "VERMELHO" && right.level !== "VERMELHO" ? -1 : right.level === "VERMELHO" && left.level !== "VERMELHO" ? 1 : 0
    );
    result[key] = entries2.map((entry) => entry.reason);
  }
  return result;
}

// server/features/alerts/project-alerts.ts
var RED_CERTIDAO_STATUSES = /* @__PURE__ */ new Set(["POSITIVA", "SOMENTE_FISICA"]);
function todayIso(today) {
  return today.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
}
function certidaoAlertLevel(status, validUntil, today = /* @__PURE__ */ new Date()) {
  if (RED_CERTIDAO_STATUSES.has(status)) return "VERMELHO";
  if (status === "PENDENTE") return "AMARELO";
  if (validUntil && String(validUntil).slice(0, 10) < todayIso(today)) return "AMARELO";
  return "NENHUM";
}
function subjectAlertKey(scope, subjectId) {
  return `${scope}:${subjectId}`;
}
function maxAlertLevel(left, right) {
  if (left === "VERMELHO" || right === "VERMELHO") return "VERMELHO";
  if (left === "AMARELO" || right === "AMARELO") return "AMARELO";
  return "NENHUM";
}
function computeSubjectAlerts(rows, today = /* @__PURE__ */ new Date()) {
  const bySubject = {};
  for (const row of rows) {
    const level = certidaoAlertLevel(row.status, row.validUntil, today);
    if (level === "NENHUM") continue;
    const key = subjectAlertKey(row.scope, row.subjectId);
    bySubject[key] = maxAlertLevel(bySubject[key], level);
  }
  return bySubject;
}
function computeAlertCounts(rows, today = /* @__PURE__ */ new Date()) {
  let vermelho = 0;
  let amarelo = 0;
  for (const level of Object.values(computeSubjectAlerts(rows, today))) {
    if (level === "VERMELHO") vermelho += 1;
    else if (level === "AMARELO") amarelo += 1;
  }
  return { vermelho, amarelo };
}
function certidaoLabel(row) {
  const typeLabel = row.type ? CERTIDAO_TYPE_LABELS[row.type] ?? row.type : "Certid\xE3o";
  return `${typeLabel} de ${row.subjectName ?? row.subjectId}`;
}
function computeConclusionBlockers(input) {
  const today = input.today ?? /* @__PURE__ */ new Date();
  const hardBlockers = input.properties.filter((property) => property.encumbranceType === "PENDENTE").map(
    (property) => `Im\xF3vel \xAB${property.description}\xBB com gravame Pendente \u2014 resolva o gravame antes de concluir o projeto.`
  );
  const redCertidoes = input.certidoes.filter((row) => certidaoAlertLevel(row.status, row.validUntil, today) === "VERMELHO").map(certidaoLabel);
  const blockers = [...hardBlockers];
  if (redCertidoes.length && !input.justification?.trim()) {
    blockers.push(`Certid\xE3o em vermelho sem justificativa registrada: ${redCertidoes.join(", ")}.`);
  }
  return { blockers, hardBlockers, redCertidoes };
}

// server/features/alerts/project-alerts-repository.ts
var EXEMPT_DOCUMENT_STATUSES = /* @__PURE__ */ new Set(["DISPENSADO", "NAO_POSSUI"]);
var exemptDocumentIds = (rows) => new Set(rows.filter((row) => EXEMPT_DOCUMENT_STATUSES.has(row.status)).map((row) => row.id));
async function loadAlertRows(familyId) {
  const db = await requireDatabase();
  const [certidaoRows, propertyRows, peopleRows, companyRows, documentRows] = await Promise.all([
    db.select({
      documentId: certidoes.documentId,
      scope: certidoes.scope,
      subjectId: certidoes.subjectId,
      type: certidoes.type,
      status: certidoes.status,
      validUntil: certidoes.validUntil
    }).from(certidoes).where(eq29(certidoes.familyId, familyId)),
    db.select({ id: properties.id, description: properties.description, encumbranceType: properties.encumbranceType }).from(properties).where(eq29(properties.familyId, familyId)),
    db.select({ id: people.id, fullName: people.fullName }).from(people).where(eq29(people.familyId, familyId)),
    db.select({ id: companies.id, legalName: companies.legalName }).from(companies).where(eq29(companies.familyId, familyId)),
    db.select({ id: documents.id, status: documents.status }).from(documents).where(eq29(documents.familyId, familyId))
  ]);
  const exempt = exemptDocumentIds(documentRows ?? []);
  const nameByKey = /* @__PURE__ */ new Map();
  for (const row of peopleRows) nameByKey.set(`PESSOA:${row.id}`, row.fullName);
  for (const row of companyRows) nameByKey.set(`SOCIEDADE:${row.id}`, row.legalName);
  return {
    certidoes: certidaoRows.filter((row) => !(row.documentId && exempt.has(row.documentId))).map((row) => ({ ...row, subjectName: nameByKey.get(`${row.scope}:${row.subjectId}`) ?? null })),
    properties: propertyRows
  };
}
async function getProjectAlertSummary(familyId) {
  const rows = await loadAlertRows(familyId);
  const bySubject = computeSubjectAlerts(rows.certidoes);
  const { blockers, hardBlockers, redCertidoes } = computeConclusionBlockers({
    certidoes: rows.certidoes,
    properties: rows.properties
  });
  const pendenteGravames = rows.properties.filter((property) => property.encumbranceType === "PENDENTE").map((property) => ({ propertyId: property.id, description: property.description }));
  return {
    bySubject,
    reasonsBySubject: computeSubjectReasons(rows.certidoes),
    counts: computeAlertCounts(rows.certidoes),
    pendenteGravames,
    redCertidoes,
    hardBlockers,
    blockers,
    canConclude: hardBlockers.length === 0
  };
}
async function getConclusionBlockers(familyId, justification) {
  const rows = await loadAlertRows(familyId);
  return computeConclusionBlockers({ certidoes: rows.certidoes, properties: rows.properties, justification }).blockers;
}
async function listProjectAlertLevels(familyIds) {
  if (!familyIds.length) return {};
  const db = await requireDatabase();
  const [allRows, documentRows] = await Promise.all([
    db.select({
      familyId: certidoes.familyId,
      documentId: certidoes.documentId,
      scope: certidoes.scope,
      subjectId: certidoes.subjectId,
      status: certidoes.status,
      validUntil: certidoes.validUntil
    }).from(certidoes).where(inArray10(certidoes.familyId, familyIds)),
    db.select({ id: documents.id, status: documents.status }).from(documents).where(inArray10(documents.familyId, familyIds))
  ]);
  const exempt = exemptDocumentIds(documentRows ?? []);
  const byFamily = /* @__PURE__ */ new Map();
  for (const row of allRows) {
    if (row.documentId && exempt.has(row.documentId)) continue;
    const list = byFamily.get(row.familyId) ?? [];
    list.push(row);
    byFamily.set(row.familyId, list);
  }
  const levels = {};
  for (const familyId of familyIds) {
    const subjectLevels = Object.values(computeSubjectAlerts(byFamily.get(familyId) ?? []));
    levels[familyId] = subjectLevels.includes("VERMELHO") ? "VERMELHO" : subjectLevels.includes("AMARELO") ? "AMARELO" : "NENHUM";
  }
  return levels;
}

// server/features/families/family-access-procedures.ts
init_schema();
import { createHash as createHash3, randomBytes } from "node:crypto";
import { and as and20, eq as eq30 } from "drizzle-orm";
import { z as z17 } from "zod";
init_database();
var hashToken = (token) => createHash3("sha256").update(token).digest("hex");
async function hasClientAccess(familyId) {
  const db = await requireDatabase();
  const [existing] = await db.select({ id: familyAccess.id }).from(familyAccess).where(and20(eq30(familyAccess.familyId, familyId), eq30(familyAccess.accessRole, "CLIENTE"))).limit(1);
  return Boolean(existing);
}
var FIRST_ACCESS_TTL_MS = 48 * 60 * 60 * 1e3;
var PASSWORD_RESET_TTL_MS = 60 * 60 * 1e3;
async function createAccessLink(familyId, personId, userId, action, ttlMs) {
  const db = await requireDatabase();
  const token = randomBytes(24).toString("base64url");
  await db.insert(firstAccessLinks).values({
    id: createId(),
    familyId,
    personId,
    tokenHash: hashToken(token),
    expiresAt: new Date(Date.now() + ttlMs),
    createdBy: String(userId)
  });
  await recordAuditSafe({ action, entityType: "FAMILIA", entityId: familyId, actorUserId: userId, familyId });
  return token;
}
var familyAccessProcedures = {
  grantClientAccess: protectedProcedure.input(z17.object({ familyId: z17.string(), userId: z17.number().int() })).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.FAMILY_GRANT_CLIENT_ACCESS);
    await assertFamilyAccess(ctx, input.familyId);
    const db = await requireDatabase();
    await db.insert(familyAccess).values({ id: createId(), familyId: input.familyId, userId: input.userId, accessRole: "CLIENTE" }).onConflictDoNothing();
    await recordAuditSafe({
      action: "ACESSO_CLIENTE_CONCEDIDO",
      entityType: "FAMILIA",
      entityId: input.familyId,
      actorUserId: user.id,
      familyId: input.familyId
    });
    return { success: true };
  }),
  generateFirstAccessLink: protectedProcedure.input(z17.object({ familyId: z17.string().min(1) })).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.FAMILY_GENERATE_FIRST_ACCESS_LINK);
    await assertFamilyAccess(ctx, input.familyId);
    if (await hasClientAccess(input.familyId)) {
      throw conflict("Esta fam\xEDlia j\xE1 possui acesso de cliente ativo. N\xE3o \xE9 necess\xE1rio gerar um novo link.");
    }
    const contact = await getPrimaryContact(input.familyId);
    if (!contact) throw badRequest("Fam\xEDlia sem titular. Defina um titular na se\xE7\xE3o Pessoas antes de gerar o link.");
    if (!contact.taxId) throw badRequest("Titular sem CPF cadastrado.");
    const token = await createAccessLink(input.familyId, contact.id, user.id, "LINK_PRIMEIRO_ACESSO_GERADO", FIRST_ACCESS_TTL_MS);
    return { token, fullName: contact.fullName };
  }),
  generatePasswordResetLink: protectedProcedure.input(z17.object({ familyId: z17.string().min(1) })).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.FAMILY_GENERATE_PASSWORD_RESET_LINK);
    await assertFamilyAccess(ctx, input.familyId);
    if (!await hasClientAccess(input.familyId)) {
      throw badRequest("Esta fam\xEDlia n\xE3o possui acesso de cliente ativo. Gere um link de primeiro acesso.");
    }
    const contact = await getPrimaryContact(input.familyId);
    if (!contact) throw badRequest("Fam\xEDlia sem titular.");
    if (!contact.taxId) throw badRequest("Titular sem CPF cadastrado.");
    const token = await createAccessLink(input.familyId, contact.id, user.id, "LINK_REDEFINICAO_SENHA_GERADO", PASSWORD_RESET_TTL_MS);
    return { token, fullName: contact.fullName };
  })
};

// server/features/families/family-export-procedures.ts
var familyExportProcedures = {
  getDashboard: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user;
    if (user.role === "CLIENTE") return getClientDashboardData(user.id);
    requirePermission(ctx, Permission.FAMILY_GET_DASHBOARD);
    return getDashboardData();
  }),
  getManagedWealth: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user;
    if (user.role === "CLIENTE") return getClientManagedWealth(user.id);
    requirePermission(ctx, Permission.FAMILY_GET_DASHBOARD);
    return getManagedWealth();
  }),
  listStorage: protectedProcedure.query(async ({ ctx }) => {
    const user = ctx.user;
    if (user.role === "CLIENTE") return listClientStorageFiles(user.id);
    requirePermission(ctx, Permission.FAMILY_LIST_STORAGE);
    return listStorageFiles();
  })
};

// server/features/families/family-timeline-repository.ts
init_schema();
init_database();
import { and as and21, count as count3, desc as desc5, eq as eq31, gt as gt2, isNull as isNull2 } from "drizzle-orm";

// shared/domain/document-status.ts
var RESOLVED_DOCUMENT_STATUSES = [
  "VALIDADO",
  "DISPENSADO",
  "NAO_POSSUI"
];
function isResolvedDocumentStatus(status) {
  return RESOLVED_DOCUMENT_STATUSES.includes(status);
}

// server/features/families/family-timeline-stages.ts
var iso = (value) => value ? new Date(value).toISOString() : null;
function makeStage(partial) {
  return { ...partial, detail: partial.detail ?? null, progress: partial.progress ?? null, at: iso(partial.at) };
}
function docDetail(documents2) {
  if (!documents2.total) return "Nenhum requisito documental aberto.";
  return `${documents2.resolved}/${documents2.total} requisitos resolvidos (validados ou dispensados).`;
}
function patrimonyDetail(patrimony) {
  const parts = [];
  if (patrimony.properties) parts.push(`${patrimony.properties} im\xF3vel(is)`);
  if (patrimony.companies) parts.push(`${patrimony.companies} sociedade(s)`);
  if (patrimony.assets) parts.push(`${patrimony.assets} ativo(s)`);
  return parts.length ? parts.join(" \xB7 ") : "Nenhum bem mapeado ainda.";
}
var PROPOSAL_LABELS = {
  RASCUNHO: "Rascunho",
  ENVIADA: "Enviada",
  ACEITA: "Aceita",
  CONTRAPROPOSTA_RECEBIDA: "Contraproposta recebida",
  RECUSADA: "Recusada"
};
function buildLeadStage(input) {
  if (!input.lead) {
    return makeStage({
      id: "interesse",
      title: "Interesse & triagem",
      description: "Cadastro p\xFAblico do interessado e an\xE1lise do s\xF3cio.",
      status: "CONCLUIDO",
      detail: "Caso aberto sem lead p\xFAblico (cria\xE7\xE3o direta pela equipe).",
      at: input.family.createdAt
    });
  }
  const accepted = input.lead.status === "ACEITO";
  const rejected = input.lead.status === "RECUSADO";
  return makeStage({
    id: "interesse",
    title: "Interesse & triagem",
    description: "Cadastro p\xFAblico do interessado e an\xE1lise do s\xF3cio.",
    status: accepted ? "CONCLUIDO" : rejected ? "BLOQUEADO" : "EM_ANDAMENTO",
    detail: accepted ? "Lead aceito \u2014 caso familiar gerado." : rejected ? "Lead recusado." : "Aguardando an\xE1lise do s\xF3cio.",
    at: accepted ? input.lead.reviewedAt ?? input.lead.createdAt : input.lead.createdAt
  });
}
function buildCoreStages(input) {
  const peopleDone = input.people.hasTitular && input.people.total >= 1;
  const assetsMapped = input.patrimony.properties + input.patrimony.companies + input.patrimony.assets;
  const docsDone = input.documents.total > 0 && input.documents.resolved >= input.documents.total;
  return [
    makeStage({
      id: "abertura",
      title: "Abertura do caso",
      description: "Fam\xEDlia e projeto criados; situa\xE7\xE3o conjugal e regime registrados.",
      status: "CONCLUIDO",
      detail: "Caso familiar ativo.",
      at: input.family.createdAt
    }),
    makeStage({
      id: "familia",
      title: "N\xFAcleo familiar",
      description: "Titular definido e membros (c\xF4njuge, filhos, netos) cadastrados.",
      status: peopleDone ? "CONCLUIDO" : input.people.total > 0 ? "EM_ANDAMENTO" : "PENDENTE",
      detail: !input.people.total ? "Nenhuma pessoa vinculada." : input.people.hasTitular ? `${input.people.total} pessoa(s) \xB7 titular definido.` : `${input.people.total} pessoa(s) \xB7 defina o titular.`,
      progress: { current: input.people.hasTitular ? 1 : 0, total: 1 }
    }),
    makeStage({
      id: "patrimonio",
      title: "Due diligence patrimonial",
      description: "Im\xF3veis, holdings/sociedades e demais ativos sob mapeamento.",
      status: assetsMapped > 0 ? "EM_ANDAMENTO" : "PENDENTE",
      detail: assetsMapped > 0 ? `${patrimonyDetail(input.patrimony)} \u2014 continue o mapeamento na aba Due Diligence.` : "Nenhum bem mapeado ainda."
    }),
    makeStage({
      id: "documentos",
      title: "Matriz documental",
      description: "Coleta, an\xE1lise e dispensas dos requisitos por membro, im\xF3vel e sociedade.",
      status: input.documents.total === 0 ? "PENDENTE" : docsDone ? "CONCLUIDO" : input.documents.resolved > 0 ? "EM_ANDAMENTO" : "PENDENTE",
      detail: docDetail(input.documents),
      progress: { current: input.documents.resolved, total: input.documents.total }
    })
  ];
}
function buildProposalStage(proposal) {
  if (!proposal) {
    return makeStage({
      id: "proposta",
      title: "Proposta financeira",
      description: "Escopo, valor e eventual contraproposta da consultoria.",
      status: "PENDENTE",
      detail: "Nenhuma proposta registrada."
    });
  }
  const statusMap = { ACEITA: "CONCLUIDO", RECUSADA: "BLOQUEADO", RASCUNHO: "PENDENTE" };
  const detailMap = {
    ACEITA: "Proposta aceita pelo cliente.",
    RECUSADA: "Proposta recusada.",
    CONTRAPROPOSTA_RECEBIDA: "Contraproposta aguardando decis\xE3o do s\xF3cio."
  };
  return makeStage({
    id: "proposta",
    title: "Proposta financeira",
    description: "Escopo, valor e eventual contraproposta da consultoria.",
    status: statusMap[proposal.status] ?? "EM_ANDAMENTO",
    detail: detailMap[proposal.status] ?? `Status: ${PROPOSAL_LABELS[proposal.status] ?? proposal.status}.`,
    at: proposal.status === "ACEITA" ? proposal.acceptedAt ?? proposal.createdAt : proposal.createdAt
  });
}

// server/features/families/family-timeline.ts
function stageWeight(entry) {
  if (entry.status === "CONCLUIDO") return 1;
  if (entry.status === "EM_ANDAMENTO") return 0.5;
  if (entry.status === "BLOQUEADO") return 0;
  if (entry.progress && entry.progress.total > 0) {
    return Math.min(1, entry.progress.current / entry.progress.total) * 0.75;
  }
  return 0;
}
function buildProcessTimeline(input) {
  const accessDone = input.access.hasClientAccess;
  const stages = [
    buildLeadStage(input),
    ...buildCoreStages(input),
    makeStage({
      id: "lwr",
      title: "Lucathi Wealth Report",
      description: "Apresenta\xE7\xE3o executiva (diagn\xF3stico, fragilidades, estrutura proposta).",
      status: input.lwr.versions > 0 ? "CONCLUIDO" : "PENDENTE",
      detail: input.lwr.versions > 0 ? `${input.lwr.versions} vers\xE3o(\xF5es) registrada(s).` : "Nenhuma vers\xE3o do LWR registrada."
    }),
    buildProposalStage(input.proposal),
    makeStage({
      id: "portal",
      title: "Portal do cliente",
      description: "Acesso do titular ao portal seguro e trilha de governan\xE7a.",
      status: accessDone ? "CONCLUIDO" : input.access.activePortalLinks > 0 ? "EM_ANDAMENTO" : "PENDENTE",
      detail: accessDone ? "Conta de cliente ativa." : input.access.activePortalLinks > 0 ? `${input.access.activePortalLinks} link(s) de portal ativo(s) \u2014 aguardando 1\xBA acesso.` : "Nenhum acesso de cliente liberado."
    })
  ];
  const currentStage = stages.find((entry) => entry.status !== "CONCLUIDO") ?? stages[stages.length - 1];
  const overallPercent = stages.length === 0 ? 0 : Math.round(stages.reduce((sum, entry) => sum + stageWeight(entry), 0) / stages.length * 100);
  return { stages, currentStageId: currentStage.id, overallPercent };
}

// server/features/families/family-timeline-repository.ts
function isResolved(status) {
  return isResolvedDocumentStatus(status);
}
async function fetchTimelineRecords(db, familyId) {
  const [leadRows, documentRows, proposalRows] = await Promise.all([
    db.select({ id: leads.id, status: leads.status, createdAt: leads.createdAt, updatedAt: leads.updatedAt }).from(leads).where(eq31(leads.familyId, familyId)).orderBy(desc5(leads.createdAt)).limit(1),
    db.select({ status: documents.status }).from(documents).where(eq31(documents.familyId, familyId)),
    db.select({
      id: financialProposals.id,
      status: financialProposals.status,
      createdAt: financialProposals.createdAt,
      acceptedAt: financialProposals.acceptedAt
    }).from(financialProposals).where(eq31(financialProposals.familyId, familyId)).orderBy(desc5(financialProposals.createdAt)).limit(1)
  ]);
  return { lead: leadRows[0] ?? null, documentRows, proposal: proposalRows[0] ?? null };
}
async function fetchTimelineCounts(db, familyId) {
  const [
    [peopleRow],
    [titularRow],
    [propertiesRow],
    [companiesRow],
    [assetsRow],
    [lwrRow],
    [clientAccessRow],
    [activePortalRow]
  ] = await Promise.all([
    db.select({ total: count3() }).from(people).where(eq31(people.familyId, familyId)),
    db.select({ total: count3() }).from(people).where(and21(eq31(people.familyId, familyId), eq31(people.isPrimaryContact, true))),
    db.select({ total: count3() }).from(properties).where(eq31(properties.familyId, familyId)),
    db.select({ total: count3() }).from(companies).where(eq31(companies.familyId, familyId)),
    db.select({ total: count3() }).from(otherAssets).where(eq31(otherAssets.familyId, familyId)),
    db.select({ total: count3() }).from(lwrReports).where(eq31(lwrReports.familyId, familyId)),
    db.select({ total: count3() }).from(familyAccess).where(and21(eq31(familyAccess.familyId, familyId), eq31(familyAccess.accessRole, "CLIENTE"))),
    db.select({ total: count3() }).from(portalLinks).where(and21(eq31(portalLinks.familyId, familyId), isNull2(portalLinks.revokedAt), gt2(portalLinks.expiresAt, /* @__PURE__ */ new Date())))
  ]);
  return {
    peopleTotal: Number(peopleRow.total),
    hasTitular: Number(titularRow.total) > 0,
    properties: Number(propertiesRow.total),
    companies: Number(companiesRow.total),
    assets: Number(assetsRow.total),
    lwrVersions: Number(lwrRow.total),
    hasClientAccess: Number(clientAccessRow.total) > 0,
    activePortalLinks: Number(activePortalRow.total)
  };
}
async function getFamilyTimelineRecord(familyId) {
  const db = await requireDatabase();
  const [family] = await db.select({ id: families.id, createdAt: families.createdAt }).from(families).where(eq31(families.id, familyId)).limit(1);
  if (!family) return null;
  const [{ lead, documentRows, proposal }, counts] = await Promise.all([
    fetchTimelineRecords(db, familyId),
    fetchTimelineCounts(db, familyId)
  ]);
  const resolved = documentRows.filter((row) => isResolved(row.status)).length;
  return buildProcessTimeline({
    family: { id: family.id, createdAt: family.createdAt },
    // leads não têm coluna reviewedAt; updatedAt aproxima o momento da análise.
    lead: lead ? { id: lead.id, status: lead.status, createdAt: lead.createdAt, reviewedAt: lead.updatedAt } : null,
    people: { total: counts.peopleTotal, hasTitular: counts.hasTitular },
    patrimony: { properties: counts.properties, companies: counts.companies, assets: counts.assets },
    documents: { total: documentRows.length, resolved },
    lwr: { versions: counts.lwrVersions },
    proposal,
    access: { hasClientAccess: counts.hasClientAccess, activePortalLinks: counts.activePortalLinks }
  });
}

// server/features/families/family-router.ts
var FAMILY_VIEWERS = [...TEAM_ROLES, "CLIENTE"];
async function withAlerts(records) {
  const alerts = await listProjectAlertLevels(records.map((record) => record.id));
  return records.map((record) => ({ ...record, alerts: alerts[record.id] ?? "NENHUM" }));
}
var familyRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    requireRole(ctx, FAMILY_VIEWERS);
    const user = ctx.user;
    if (user.role !== "CLIENTE") return withAlerts(await listFamilyRecords());
    const db = await requireDatabase();
    const accessRows = await db.select({ familyId: familyAccess.familyId }).from(familyAccess).where(eq32(familyAccess.userId, user.id));
    const records = await Promise.all(accessRows.map((entry) => getFamilyRecord(entry.familyId)));
    return withAlerts(records.filter((record) => record !== null));
  }),
  get: protectedProcedure.input(z18.object({ familyId: z18.string().min(1) })).query(async ({ ctx, input }) => {
    requireRole(ctx, FAMILY_VIEWERS);
    await assertFamilyAccess(ctx, input.familyId);
    return getFamilyRecord(input.familyId);
  }),
  updateStatus: protectedProcedure.input(z18.object({ familyId: z18.string().min(1), status: z18.enum(projectStatusValues), justification: z18.string().max(2e3).optional() })).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.FAMILY_UPDATE_STATUS);
    await assertFamilyAccess(ctx, input.familyId);
    if (input.status === "CONCLUIDO") {
      const blockers = await getConclusionBlockers(input.familyId, input.justification);
      if (blockers.length) throw badRequest(`O projeto n\xE3o pode ser conclu\xEDdo: ${blockers.join(" ")}`);
    }
    await setProjectStatusRecord(input.familyId, input.status);
    await recordAudit({
      action: "PROJETO_STATUS_ATUALIZADO",
      entityType: "FAMILIA",
      entityId: input.familyId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { status: input.status, justification: input.justification ?? "" }
    });
    return { success: true, status: input.status };
  }),
  timeline: protectedProcedure.input(z18.object({ familyId: z18.string().min(1) })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return getFamilyTimelineRecord(input.familyId);
  }),
  create: protectedProcedure.input(familyInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.FAMILY_CREATE);
    const result = await createFamilyRecord(input, user.id);
    await recordAuditSafe({
      action: "FAMILIA_CRIADA",
      entityType: "FAMILIA",
      entityId: result.familyId,
      actorUserId: user.id,
      familyId: result.familyId
    });
    return result;
  }),
  ...familyAccessProcedures,
  ...familyExportProcedures
});

// server/features/reports/lwr-router.ts
init_schema();
import { desc as desc6, eq as eq33 } from "drizzle-orm";
import { z as z20 } from "zod";
init_database();

// server/features/reports/lwr-types.ts
import { z as z19 } from "zod";
var lwrInputSchema = z19.object({
  familyId: z19.string().min(1),
  baseDate: z19.string().min(10),
  proposedStructure: z19.string().min(10).max(12e3),
  financialProposal: z19.string().max(12e3).optional().default("Proposta financeira gerenciada no m\xF3dulo aut\xF4nomo."),
  canvaUrl: z19.string().max(1e3).optional(),
  presentationFileKey: z19.string().max(500).optional()
});

// server/features/reports/lwr-router.ts
var LWR_LIST_LIMIT = 100;
var lwrRouter = router({
  list: protectedProcedure.input(z20.object({ familyId: z20.string() })).query(async ({ ctx, input }) => {
    requirePermission(ctx, Permission.LWR_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    const db = await requireDatabase();
    return db.select().from(lwrReports).where(eq33(lwrReports.familyId, input.familyId)).orderBy(desc6(lwrReports.version)).limit(LWR_LIST_LIMIT);
  }),
  create: protectedProcedure.input(lwrInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.LWR_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    return withAdvisoryLock(
      requireDatabase(),
      "LWR_CREATE",
      input.familyId,
      async (tx) => {
        const previous = await tx.select({ version: lwrReports.version }).from(lwrReports).where(eq33(lwrReports.familyId, input.familyId)).orderBy(desc6(lwrReports.version)).limit(1);
        const version = (previous[0]?.version ?? 0) + 1;
        const reportId = createId();
        await tx.insert(lwrReports).values({
          id: reportId,
          familyId: input.familyId,
          version,
          responsibleUserId: String(user.id),
          baseDate: input.baseDate,
          proposedStructure: input.proposedStructure,
          financialProposal: input.financialProposal || "Proposta financeira gerenciada no m\xF3dulo aut\xF4nomo.",
          canvaUrl: input.canvaUrl || null,
          presentationFileKey: input.presentationFileKey || null
        });
        await recordAudit({ action: "LWR_CRIADO", entityType: "LWR", entityId: reportId, actorUserId: user.id, familyId: input.familyId, metadata: { version } });
        return { reportId, version };
      }
    );
  })
});

// server/features/people/person-router.ts
import { z as z21 } from "zod";

// server/features/people/person-attachments-procedure.ts
var personAttachmentsProcedure = {
  attachDocuments: protectedProcedure.input(attachDocumentsSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PEOPLE_ATTACH_DOCUMENTS);
    await assertFamilyAccess(ctx, input.familyId);
    const person = await getPersonRecord(input.personId);
    if (!person || person.familyId !== input.familyId) {
      throw notFound("Pessoa n\xE3o encontrada nesta fam\xEDlia.");
    }
    const stored = [];
    for (const attachment of input.attachments) {
      const documentId = await findOrCreateDocumentRecord({
        familyId: input.familyId,
        entityType: "PESSOA",
        entityId: input.personId,
        category: attachment.category
      });
      const result = await storeDocumentVersion({
        documentId,
        fileName: attachment.fileName,
        mimeType: attachment.mimeType,
        base64Data: attachment.base64Data,
        userId: user.id
      });
      stored.push({
        documentId,
        versionNumber: result.versionNumber,
        category: attachment.category
      });
    }
    await recordAudit({
      action: "ANEXOS_PESSOA_ENVIADOS",
      entityType: "PESSOA",
      entityId: input.personId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: {
        count: stored.length,
        categories: stored.map((entry) => entry.category).join(", ")
      }
    });
    return { stored };
  })
};

// server/features/people/person-write-procedures.ts
import { TRPCError as TRPCError5 } from "@trpc/server";

// server/features/people/person-delete-repository.ts
init_schema();
init_database();
import { and as and22, eq as eq34 } from "drizzle-orm";
async function removePersonRecord2(familyId, personId) {
  const db = await requireDatabase();
  return runInTransaction(db, async (tx) => {
    const [person] = await tx.select().from(people).where(and22(eq34(people.id, personId), eq34(people.familyId, familyId))).limit(1);
    if (!person) throw notFound("Pessoa n\xE3o encontrada nesta fam\xEDlia.");
    const [owner] = await tx.select({ id: propertyOwners.id }).from(propertyOwners).where(eq34(propertyOwners.personId, personId)).limit(1);
    if (owner) throw conflict("N\xE3o \xE9 poss\xEDvel excluir: a pessoa \xE9 titular de im\xF3vel.");
    const [stakeholder] = await tx.select({ id: companyStakeholders.id }).from(companyStakeholders).where(eq34(companyStakeholders.personId, personId)).limit(1);
    if (stakeholder) throw conflict("N\xE3o \xE9 poss\xEDvel excluir: a pessoa tem participa\xE7\xE3o em sociedade.");
    const [asset] = await tx.select({ id: otherAssets.id }).from(otherAssets).where(eq34(otherAssets.ownerPersonId, personId)).limit(1);
    if (asset) throw conflict("N\xE3o \xE9 poss\xEDvel excluir: a pessoa \xE9 respons\xE1vel por ativos.");
    const docsToArchive = await tx.select({ id: documents.id }).from(documents).where(and22(eq34(documents.familyId, familyId), eq34(documents.entityId, personId)));
    if (docsToArchive.length) {
      await tx.update(documents).set({ status: "DISPENSADO" }).where(and22(eq34(documents.familyId, familyId), eq34(documents.entityId, personId)));
    }
    await tx.delete(people).where(eq34(people.id, personId));
    return { archivedDocuments: docsToArchive.length };
  });
}

// server/features/people/person-write-procedures.ts
async function runPersonMutation(action, fallback) {
  try {
    return await action();
  } catch (error) {
    if (error instanceof TRPCError5) throw error;
    throw badRequest(error instanceof Error ? error.message : fallback);
  }
}
var personWriteProcedures = {
  create: protectedProcedure.input(personInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PEOPLE_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    const personId = await runPersonMutation(() => addPersonRecord(input), "Erro ao cadastrar pessoa.");
    await ensureCertidoesForSubject({ familyId: input.familyId, scope: "PESSOA", subjectId: personId });
    const person = await getPersonRecord(personId);
    await recordAudit({
      action: "PESSOA_CRIADA",
      entityType: "PESSOA",
      entityId: personId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { isDependent: person?.isDependent ?? false }
    });
    return { personId };
  }),
  update: protectedProcedure.input(personUpdateSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PEOPLE_UPDATE);
    await assertFamilyAccess(ctx, input.familyId);
    const result = await runPersonMutation(() => updatePersonRecord(input), "Erro ao atualizar pessoa.");
    const person = await getPersonRecord(input.personId);
    const reconciled = person ? await reconcileEntityDocuments({
      familyId: input.familyId,
      entityType: "PESSOA",
      entityId: input.personId,
      categories: computePersonCategories({ vinculo: person.vinculo, civilStatus: person.civilStatus })
    }) : { created: 0, removed: 0 };
    await recordAudit({
      action: "PESSOA_ATUALIZADA",
      entityType: "PESSOA",
      entityId: input.personId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: {
        migratedFiles: result.migratedFiles,
        requirementsCreated: reconciled.created,
        requirementsRemoved: reconciled.removed,
        isDependent: person?.isDependent ?? false
      }
    });
    return result;
  }),
  remove: protectedProcedure.input(removePersonSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PEOPLE_REMOVE);
    await assertFamilyAccess(ctx, input.familyId);
    const result = await runPersonMutation(() => removePersonRecord2(input.familyId, input.personId), "Erro ao excluir pessoa.");
    await recordAudit({
      action: "PESSOA_EXCLUIDA",
      entityType: "PESSOA",
      entityId: input.personId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { archivedDocuments: result.archivedDocuments }
    });
    return result;
  }),
  setPrimaryContact: protectedProcedure.input(setPrimaryContactSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PEOPLE_SET_PRIMARY_CONTACT);
    const { migratedFiles } = await runPersonMutation(() => setPrimaryContact(input), "Erro ao definir titular.");
    await recordAudit({
      action: "TITULAR_FAMILIA_DEFINIDO",
      entityType: "PESSOA",
      entityId: input.personId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { migratedFiles }
    });
    return { success: true, migratedFiles };
  })
};

// server/features/people/person-router.ts
var personRouter = router({
  list: protectedProcedure.input(z21.object({ familyId: z21.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return listPeopleByFamily(input.familyId);
  }),
  ...personWriteProcedures,
  ...personAttachmentsProcedure
});

// server/features/portal/portal-router.ts
init_schema();
import { createHash as createHash4, randomBytes as randomBytes2 } from "node:crypto";
import { and as and23, desc as desc8, eq as eq36, gt as gt3, isNull as isNull3 } from "drizzle-orm";
import { z as z22 } from "zod";
init_database();

// server/features/portal/portal-status-query.ts
init_schema();
init_database();
import { desc as desc7, eq as eq35 } from "drizzle-orm";
var PORTAL_LIST_LIMIT = 200;
async function getPortalStatusPayload(familyId) {
  const db = await requireDatabase();
  const [familyRows, projectRows, documentList, reports] = await Promise.all([
    db.select({ id: families.id, name: families.name }).from(families).where(eq35(families.id, familyId)).limit(1),
    db.select({
      id: projects.id,
      familyId: projects.familyId,
      title: projects.title,
      status: projects.status
    }).from(projects).where(eq35(projects.familyId, familyId)).limit(1),
    db.select({
      id: documents.id,
      familyId: documents.familyId,
      entityType: documents.entityType,
      entityId: documents.entityId,
      category: documents.category,
      status: documents.status,
      currentVersion: documents.currentVersion,
      updatedAt: documents.updatedAt
    }).from(documents).where(eq35(documents.familyId, familyId)).orderBy(desc7(documents.updatedAt)).limit(PORTAL_LIST_LIMIT),
    db.select({
      id: lwrReports.id,
      familyId: lwrReports.familyId,
      version: lwrReports.version,
      baseDate: lwrReports.baseDate,
      canvaUrl: lwrReports.canvaUrl,
      presentationFileKey: lwrReports.presentationFileKey,
      createdAt: lwrReports.createdAt
    }).from(lwrReports).where(eq35(lwrReports.familyId, familyId)).orderBy(desc7(lwrReports.createdAt)).limit(PORTAL_LIST_LIMIT)
  ]);
  return {
    family: familyRows[0] ?? null,
    project: projectRows[0] ?? null,
    documents: documentList,
    reports
  };
}

// server/features/portal/portal-router.ts
var hashToken2 = (token) => createHash4("sha256").update(token).digest("hex");
function resolveTrustedOrigin(origin, reqHost) {
  const parsed2 = new URL(origin);
  if (parsed2.protocol !== "https:" && parsed2.protocol !== "http:") {
    throw badRequest("Origem do portal inv\xE1lida.");
  }
  const normalized = parsed2.origin.replace(/\/+$/, "");
  if (!reqHost && !ENV.isProduction) return normalized;
  if (parsed2.host === reqHost) return normalized;
  if (getAllowedOrigins().has(normalized)) return normalized;
  throw badRequest("Origem do portal n\xE3o autorizada.");
}
async function getActivePortalLink(token) {
  const db = await requireDatabase();
  const [link] = await db.select().from(portalLinks).where(and23(eq36(portalLinks.tokenHash, hashToken2(token)), isNull3(portalLinks.revokedAt), gt3(portalLinks.expiresAt, /* @__PURE__ */ new Date()))).limit(1);
  return link ?? null;
}
var portalRouter = router({
  createLink: protectedProcedure.input(z22.object({ familyId: z22.string(), origin: z22.string().url() })).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PORTAL_CREATE_LINK);
    await assertFamilyAccess(ctx, input.familyId);
    const headers = ctx.req?.headers;
    const host = headers?.["x-forwarded-host"] ?? headers?.host;
    const safeOrigin = resolveTrustedOrigin(input.origin, Array.isArray(host) ? host[0] : host);
    const token = randomBytes2(24).toString("base64url");
    const db = await requireDatabase();
    const linkId = createId();
    await db.insert(portalLinks).values({
      id: linkId,
      familyId: input.familyId,
      tokenHash: hashToken2(token),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1e3),
      createdBy: String(user.id)
    });
    await recordAudit({ action: "LINK_PORTAL_GERADO", entityType: "FAMILIA", entityId: input.familyId, actorUserId: user.id, familyId: input.familyId });
    return { id: linkId, url: `${safeOrigin}/portal/${token}`, expiresInDays: 7 };
  }),
  listLinks: protectedProcedure.input(z22.object({ familyId: z22.string() })).query(async ({ ctx, input }) => {
    requirePermission(ctx, Permission.PORTAL_LIST_LINKS);
    await assertFamilyAccess(ctx, input.familyId);
    const db = await requireDatabase();
    return db.select({ id: portalLinks.id, expiresAt: portalLinks.expiresAt, revokedAt: portalLinks.revokedAt, createdAt: portalLinks.createdAt }).from(portalLinks).where(eq36(portalLinks.familyId, input.familyId)).orderBy(desc8(portalLinks.createdAt));
  }),
  revokeLink: protectedProcedure.input(z22.object({ linkId: z22.string() })).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PORTAL_REVOKE_LINK);
    const db = await requireDatabase();
    const [link] = await db.select().from(portalLinks).where(eq36(portalLinks.id, input.linkId)).limit(1);
    if (!link) throw notFound("Link n\xE3o encontrado.");
    await assertFamilyAccess(ctx, link.familyId);
    await db.update(portalLinks).set({ revokedAt: /* @__PURE__ */ new Date() }).where(eq36(portalLinks.id, input.linkId));
    await recordAudit({ action: "LINK_PORTAL_REVOGADO", entityType: "FAMILIA", entityId: link.familyId, actorUserId: user.id, familyId: link.familyId });
    return { success: true };
  }),
  status: publicProcedure.input(z22.object({ token: z22.string().min(16) })).query(async ({ ctx, input }) => {
    checkRateLimit(`portal:status:${ctx.req.ip ?? "unknown"}`, 30);
    const link = await getActivePortalLink(input.token);
    if (!link) throw notFound("Link inv\xE1lido, revogado ou expirado.");
    return getPortalStatusPayload(link.familyId);
  }),
  uploadDocument: publicProcedure.input(z22.object({ token: z22.string().min(16), documentId: z22.string(), fileName: z22.string(), mimeType: z22.string(), base64Data: z22.string() })).mutation(async ({ ctx, input }) => {
    checkRateLimit(`portal:upload:${ctx.req.ip ?? "unknown"}`, 15);
    const link = await getActivePortalLink(input.token);
    if (!link) throw notFound("Link inv\xE1lido, revogado ou expirado.");
    const document = await getDocumentRecord(input.documentId);
    if (!document || document.familyId !== link.familyId) throw badRequest("Documento n\xE3o autorizado.");
    const result = await storeDocumentVersion({ ...input, userId: 0 });
    await recordAudit({ action: "VERSAO_DOCUMENTO_ENVIADA_PORTAL", entityType: "DOCUMENTO", entityId: input.documentId, familyId: link.familyId, metadata: { version: result.versionNumber } });
    return result;
  })
});

// server/features/properties/property-router.ts
import { z as z26 } from "zod";

// server/features/properties/property-delete-repository.ts
init_schema();
init_database();
import { and as and24, eq as eq37 } from "drizzle-orm";
async function removePropertyRecord(familyId, propertyId) {
  const db = await requireDatabase();
  return runInTransaction(db, async (tx) => {
    const [property] = await tx.select().from(properties).where(and24(eq37(properties.id, propertyId), eq37(properties.familyId, familyId))).limit(1);
    if (!property) throw notFound("Im\xF3vel n\xE3o encontrado nesta fam\xEDlia.");
    const [owner] = await tx.select({ id: propertyOwners.id }).from(propertyOwners).where(eq37(propertyOwners.propertyId, propertyId)).limit(1);
    if (owner) {
      throw conflict("N\xE3o \xE9 poss\xEDvel excluir: remova as titularidades do im\xF3vel antes.");
    }
    const docs = await tx.select({ id: documents.id }).from(documents).where(and24(eq37(documents.familyId, familyId), eq37(documents.entityId, propertyId)));
    if (docs.length) {
      await tx.update(documents).set({ status: "DISPENSADO" }).where(and24(eq37(documents.familyId, familyId), eq37(documents.entityId, propertyId)));
    }
    await tx.delete(properties).where(eq37(properties.id, propertyId));
    return { archivedDocuments: docs.length };
  });
}

// server/features/properties/property-owner-procedures.ts
import { z as z25 } from "zod";

// server/features/properties/property-repository.ts
init_schema();
init_database();
import { and as and25, desc as desc9, eq as eq39 } from "drizzle-orm";

// server/features/properties/property-owner-repository.ts
init_schema();
import { eq as eq38 } from "drizzle-orm";
init_database();
var PCT_EPSILON2 = 1e-3;
function totalOwnership(rows) {
  return rows.reduce((sum, row) => sum + Number(row.ownershipPercentage ?? 0), 0);
}
async function addPropertyOwnerRecord(input) {
  const id = createId();
  await withAdvisoryLock(
    requireDatabase(),
    "PROPERTY_OWNER_PERCENT",
    input.propertyId,
    async (tx) => {
      const existing = await tx.select().from(propertyOwners).where(eq38(propertyOwners.propertyId, input.propertyId));
      const duplicate = input.personId && existing.some((row) => row.personId === input.personId) || input.companyId && existing.some((row) => row.companyId === input.companyId);
      if (duplicate) {
        throw conflict("Este membro j\xE1 est\xE1 vinculado a este im\xF3vel.");
      }
      const currentTotal = totalOwnership(existing);
      if (currentTotal + input.ownershipPercentage > 100 + PCT_EPSILON2) {
        throw conflict(
          `A soma das titularidades n\xE3o pode passar de 100% (atual ${currentTotal}%).`
        );
      }
      await tx.insert(propertyOwners).values({
        ...input,
        id,
        personId: input.personId ?? null,
        companyId: input.companyId ?? null,
        ownershipPercentage: input.ownershipPercentage.toFixed(2)
      });
    }
  );
  return id;
}
async function updatePropertyOwnerRecord(input) {
  await withAdvisoryLock(
    requireDatabase(),
    "PROPERTY_OWNER_PERCENT",
    input.propertyId,
    async (tx) => {
      const [owner] = await tx.select().from(propertyOwners).where(eq38(propertyOwners.id, input.ownerId)).limit(1);
      if (!owner || owner.propertyId !== input.propertyId) {
        throw notFound("Titularidade n\xE3o encontrada.");
      }
      const others = await tx.select().from(propertyOwners).where(eq38(propertyOwners.propertyId, input.propertyId));
      const remaining = others.filter((row) => row.id !== input.ownerId);
      const personId = input.personId ?? owner.personId;
      const companyId = input.companyId ?? owner.companyId;
      if (Boolean(personId) === Boolean(companyId)) {
        throw badRequest("A titularidade exige exatamente um dono: pessoa ou sociedade.");
      }
      const duplicate = personId && remaining.some((row) => row.personId === personId) || companyId && remaining.some((row) => row.companyId === companyId);
      if (duplicate) {
        throw conflict("Este membro j\xE1 est\xE1 vinculado a este im\xF3vel.");
      }
      const percentage = input.ownershipPercentage ?? Number(owner.ownershipPercentage);
      const remainingTotal = totalOwnership(remaining);
      if (remainingTotal + percentage > 100 + PCT_EPSILON2) {
        throw conflict(
          `A soma das titularidades n\xE3o pode passar de 100% (atual ${remainingTotal}%).`
        );
      }
      await tx.update(propertyOwners).set({
        personId: personId ?? null,
        companyId: companyId ?? null,
        ownershipPercentage: percentage.toFixed(2),
        rightType: input.rightType ?? owner.rightType
      }).where(eq38(propertyOwners.id, input.ownerId));
    }
  );
}
async function removePropertyOwnerRecord(input) {
  const db = await requireDatabase();
  const [removed] = await db.delete(propertyOwners).where(eq38(propertyOwners.id, input.ownerId)).returning({ id: propertyOwners.id, propertyId: propertyOwners.propertyId });
  if (!removed || removed.propertyId !== input.propertyId) {
    throw notFound("Titularidade n\xE3o encontrada.");
  }
  return removed.id;
}
async function listPropertyOwners(propertyId) {
  const db = await requireDatabase();
  return db.select().from(propertyOwners).where(eq38(propertyOwners.propertyId, propertyId));
}

// server/features/properties/property-repository.ts
var formatMoney = (value) => value === void 0 ? null : value.toFixed(2);
var cleanText = (value) => value || null;
function buildPropertyIdentity(input) {
  return {
    description: input.description,
    kind: input.kind ?? null,
    uf: input.uf ?? null,
    cep: input.cep ? input.cep.replace(/\D/g, "").slice(0, 8) || null : null,
    hasRegistration: input.hasRegistration,
    registrationNumber: input.hasRegistration ? cleanText(input.registrationNumber) : null,
    alternativeDocType: input.hasRegistration ? null : cleanText(input.alternativeDocType),
    noRegistrationReason: input.hasRegistration ? null : cleanText(input.noRegistrationReason),
    registryOfficeNumber: input.registryOfficeNumber ?? null,
    registryUf: input.registryUf ?? null,
    registryCity: cleanText(input.registryCity),
    propertyCity: input.propertyCity,
    inscricaoImobiliaria: cleanText(input.inscricaoImobiliaria),
    ccir: cleanText(input.ccir),
    nirf: cleanText(input.nirf)
  };
}
function buildPropertyFinancials(input) {
  return {
    notes: cleanText(input.notes),
    acquisitionDate: cleanText(input.acquisitionDate),
    irpfBalanceValue: formatMoney(input.declaredValue),
    marketValue: formatMoney(input.marketValue),
    venalValue: formatMoney(input.venalValue),
    irGcapValue: formatMoney(input.irGcapValue),
    emolumentsValue: formatMoney(input.emolumentsValue),
    itbiRate: formatMoney(input.itbiRate),
    hasLaudemio: input.hasLaudemio,
    laudemioRate: input.hasLaudemio ? formatMoney(input.laudemioRate) : null,
    utility: input.utility,
    rentValue: input.utility === "LOCACAO_ARRENDAMENTO" ? formatMoney(input.rentValue) : null,
    encumbranceType: input.encumbranceType,
    encumbranceNote: cleanText(input.encumbranceNote)
  };
}
async function createPropertyRecord(input) {
  const db = await requireDatabase();
  const [existing] = await db.select().from(properties).where(and25(eq39(properties.familyId, input.familyId), eq39(properties.description, input.description), eq39(properties.propertyCity, input.propertyCity))).limit(1);
  if (existing) return existing.id;
  const id = createId();
  await db.insert(properties).values({
    ...buildPropertyIdentity(input),
    ...buildPropertyFinancials(input),
    id,
    familyId: input.familyId
  });
  return id;
}
async function updatePropertyRecord(input) {
  const db = await requireDatabase();
  const [current] = await db.select().from(properties).where(eq39(properties.id, input.propertyId)).limit(1);
  if (!current) throw notFound("Im\xF3vel n\xE3o encontrado.");
  await db.update(properties).set({ ...buildPropertyIdentity(input), ...buildPropertyFinancials(input), updatedAt: /* @__PURE__ */ new Date() }).where(eq39(properties.id, input.propertyId));
  return { propertyId: input.propertyId };
}
async function listPropertyRecords(familyId) {
  const db = await requireDatabase();
  return db.select().from(properties).where(eq39(properties.familyId, familyId)).orderBy(desc9(properties.updatedAt));
}
async function getPropertyRecord(propertyId) {
  const db = await requireDatabase();
  const [result] = await db.select().from(properties).where(eq39(properties.id, propertyId)).limit(1);
  return result ?? null;
}

// server/features/properties/property-types.ts
import { z as z24 } from "zod";
init_schema();

// server/features/properties/property-owner-schemas.ts
import { z as z23 } from "zod";
var propertyOwnerInputSchema = z23.object({
  propertyId: z23.string().min(1),
  personId: z23.string().min(1).optional(),
  companyId: z23.string().min(1).optional(),
  ownershipPercentage: z23.number().positive("Percentual deve ser maior que zero.").max(100, "Percentual deve estar entre 0 e 100."),
  rightType: z23.enum(["PROPRIEDADE", "USUFRUTO", "NUA_PROPRIEDADE"])
}).refine((input) => Boolean(input.personId) !== Boolean(input.companyId), {
  message: "A titularidade exige exatamente um dono: pessoa ou sociedade.",
  path: ["personId"]
});
var propertyOwnerUpdateSchema = z23.object({
  propertyId: z23.string().min(1),
  ownerId: z23.string().min(1),
  personId: z23.string().min(1).optional(),
  companyId: z23.string().min(1).optional(),
  ownershipPercentage: z23.number().positive().max(100).optional(),
  rightType: z23.enum(["PROPRIEDADE", "USUFRUTO", "NUA_PROPRIEDADE"]).optional()
}).refine(
  (input) => input.personId === void 0 && input.companyId === void 0 || Boolean(input.personId) !== Boolean(input.companyId),
  { message: "A titularidade exige exatamente um dono: pessoa ou sociedade.", path: ["personId"] }
);
var propertyOwnerDeleteSchema = z23.object({ propertyId: z23.string().min(1), ownerId: z23.string().min(1) });
var removePropertySchema = z23.object({ familyId: z23.string().min(1), propertyId: z23.string().min(1) });

// server/features/properties/property-types.ts
var propertyKindSchema = z24.enum(propertyKindValues);
var propertyUtilitySchema = z24.enum(propertyUtilityValues);
var encumbranceTypeSchema = z24.enum(encumbranceTypeValues);
var moneySchema = z24.number().nonnegative();
var propertyBaseSchema = z24.object({
  familyId: z24.string().min(1, "Projeto obrigat\xF3rio."),
  description: z24.string().min(3, "Informe a descri\xE7\xE3o (m\xEDnimo 3 caracteres).").max(240),
  kind: propertyKindSchema.optional(),
  uf: ufSchema.optional(),
  cep: z24.string().max(8).optional().or(z24.literal("")),
  hasRegistration: z24.boolean().default(true),
  registrationNumber: z24.string().max(120).optional(),
  alternativeDocType: z24.enum(["ESCRITURA_PUBLICA", "CONTRATO_COMPRA_VENDA"]).optional(),
  noRegistrationReason: z24.string().max(1e3).optional(),
  registryOfficeNumber: z24.number().int().min(1).max(55).optional(),
  registryUf: ufSchema.optional(),
  registryCity: z24.string().max(120).optional(),
  propertyCity: z24.string().min(2, "Informe a cidade do im\xF3vel.").max(120),
  inscricaoImobiliaria: z24.string().max(120).optional(),
  ccir: z24.string().max(40).optional(),
  nirf: z24.string().max(40).optional(),
  notes: z24.string().max(4e3).optional(),
  acquisitionDate: isoDateSchema("Data de aquisi\xE7\xE3o inv\xE1lida (use AAAA-MM-DD).").optional(),
  declaredValue: moneySchema.optional(),
  marketValue: moneySchema.optional(),
  venalValue: moneySchema.optional(),
  irGcapValue: moneySchema.optional(),
  emolumentsValue: moneySchema.optional(),
  itbiRate: z24.number().min(0, "Al\xEDquota de ITBI n\xE3o pode ser negativa.").max(100, "Al\xEDquota de ITBI deve estar entre 0 e 100.").optional(),
  hasLaudemio: z24.boolean().default(false),
  laudemioRate: z24.number().min(0, "Al\xEDquota de laudemio n\xE3o pode ser negativa.").max(100, "Al\xEDquota de laudemio deve estar entre 0 e 100.").optional(),
  utility: propertyUtilitySchema.default("PENDENTE"),
  rentValue: moneySchema.optional(),
  encumbranceType: encumbranceTypeSchema.default("PENDENTE"),
  encumbranceNote: z24.string().max(1e3).optional()
});
function withPropertyRules(schema) {
  return schema.refine(
    (input) => input.hasRegistration || Boolean(input.alternativeDocType && input.noRegistrationReason && String(input.noRegistrationReason).trim().length >= 3),
    { message: "Im\xF3veis sem matr\xEDcula exigem documento alternativo (Escritura P\xFAblica ou Contrato de Compra e Venda) e justificativa.", path: ["alternativeDocType"] }
  ).refine(
    (input) => input.kind !== "RURAL" || Boolean(String(input.ccir ?? "").trim() && String(input.nirf ?? "").trim()),
    { message: "Im\xF3vel rural exige CCIR e NIRF.", path: ["ccir"] }
  ).refine(
    (input) => !input.hasLaudemio || input.laudemioRate !== void 0 && Number(input.laudemioRate) > 0,
    { message: "Laud\xEAmio confirmado exige al\xEDquota maior que zero.", path: ["laudemioRate"] }
  ).refine(
    (input) => input.utility !== "LOCACAO_ARRENDAMENTO" || input.rentValue !== void 0 && Number(input.rentValue) > 0,
    { message: "Loca\xE7\xE3o/Arrendamento exige valor de loca\xE7\xE3o maior que zero.", path: ["rentValue"] }
  );
}
var propertyInputSchema = withPropertyRules(propertyBaseSchema);
var propertyUpdateSchema = withPropertyRules(propertyBaseSchema.omit({ familyId: true }).extend({ propertyId: z24.string().min(1) }));

// server/features/properties/property-owner-procedures.ts
var propertyOwnerProcedures = {
  owners: protectedProcedure.input(z25.object({ propertyId: z25.string() })).query(async ({ ctx, input }) => {
    const property = await getPropertyRecord(input.propertyId);
    if (!property) return [];
    await assertFamilyAccess(ctx, property.familyId);
    return listPropertyOwners(input.propertyId);
  }),
  addOwner: protectedProcedure.input(propertyOwnerInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPERTY_ADD_OWNER);
    const property = await getPropertyRecord(input.propertyId);
    if (!property) throw notFound("Im\xF3vel n\xE3o encontrado.");
    await assertFamilyAccess(ctx, property.familyId);
    const ownerId = await addPropertyOwnerRecord(input);
    await recordAudit({
      action: "TITULARIDADE_REGISTRADA",
      entityType: "IMOVEL",
      entityId: input.propertyId,
      actorUserId: user.id,
      familyId: property.familyId,
      metadata: {
        ownerId,
        personId: input.personId ?? "",
        companyId: input.companyId ?? "",
        ownershipPercentage: input.ownershipPercentage
      }
    });
    return { ownerId };
  }),
  updateOwner: protectedProcedure.input(propertyOwnerUpdateSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPERTY_UPDATE_OWNER);
    const property = await getPropertyRecord(input.propertyId);
    if (!property) throw notFound("Im\xF3vel n\xE3o encontrado.");
    await assertFamilyAccess(ctx, property.familyId);
    await updatePropertyOwnerRecord(input);
    await recordAudit({
      action: "TITULARIDADE_ATUALIZADA",
      entityType: "IMOVEL",
      entityId: input.propertyId,
      actorUserId: user.id,
      familyId: property.familyId,
      metadata: { ownerId: input.ownerId }
    });
    return { success: true };
  }),
  removeOwner: protectedProcedure.input(propertyOwnerDeleteSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPERTY_REMOVE_OWNER);
    const property = await getPropertyRecord(input.propertyId);
    if (!property) throw notFound("Im\xF3vel n\xE3o encontrado.");
    await assertFamilyAccess(ctx, property.familyId);
    await removePropertyOwnerRecord(input);
    await recordAudit({
      action: "TITULARIDADE_REMOVIDA",
      entityType: "IMOVEL",
      entityId: input.propertyId,
      actorUserId: user.id,
      familyId: property.familyId,
      metadata: { ownerId: input.ownerId }
    });
    return { success: true };
  })
};

// server/features/properties/property-router.ts
var propertyRouter = router({
  list: protectedProcedure.input(z26.object({ familyId: z26.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return listPropertyRecords(input.familyId);
  }),
  create: protectedProcedure.input(propertyInputSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPERTY_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    const propertyId = await createPropertyRecord(input);
    const { created, removed } = await reconcileEntityDocuments({
      familyId: input.familyId,
      entityType: "IMOVEL",
      entityId: propertyId,
      categories: computePropertyCategories(input)
    });
    await recordAudit({
      action: "IMOVEL_CRIADO",
      entityType: "IMOVEL",
      entityId: propertyId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { requirements: created, requirementsRemoved: removed }
    });
    return { propertyId };
  }),
  update: protectedProcedure.input(propertyUpdateSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPERTY_UPDATE);
    const property = await getPropertyRecord(input.propertyId);
    if (!property) throw notFound("Im\xF3vel n\xE3o encontrado.");
    await assertFamilyAccess(ctx, property.familyId);
    const result = await updatePropertyRecord(input);
    const updated = await getPropertyRecord(input.propertyId);
    const reconciled = updated ? await reconcileEntityDocuments({
      familyId: property.familyId,
      entityType: "IMOVEL",
      entityId: input.propertyId,
      categories: computePropertyCategories(updated)
    }) : { created: 0, removed: 0 };
    await recordAudit({
      action: "IMOVEL_ATUALIZADO",
      entityType: "IMOVEL",
      entityId: input.propertyId,
      actorUserId: user.id,
      familyId: property.familyId,
      metadata: { requirementsCreated: reconciled.created, requirementsRemoved: reconciled.removed }
    });
    return result;
  }),
  remove: protectedProcedure.input(removePropertySchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPERTY_REMOVE);
    await assertFamilyAccess(ctx, input.familyId);
    const result = await removePropertyRecord(input.familyId, input.propertyId);
    await recordAudit({
      action: "IMOVEL_EXCLUIDO",
      entityType: "IMOVEL",
      entityId: input.propertyId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { archivedDocuments: result.archivedDocuments }
    });
    return result;
  }),
  ...propertyOwnerProcedures
});

// server/features/users/user-router.ts
init_schema();
import { desc as desc10, eq as eq40 } from "drizzle-orm";
import { z as z27 } from "zod";
init_roles();
init_database();
var userRouter = router({
  list: protectedProcedure.query(async ({ ctx }) => {
    requirePermission(ctx, Permission.USER_LIST);
    const db = await requireDatabase();
    return db.select({ id: users.id, name: users.name, email: users.email, role: users.role }).from(users).orderBy(desc10(users.lastSignedIn));
  }),
  changeRole: protectedProcedure.input(z27.object({ userId: z27.number().int(), role: z27.enum(APP_ROLES) })).mutation(async ({ ctx, input }) => {
    const actor = requirePermission(ctx, Permission.USER_CHANGE_ROLE);
    if (input.userId === actor.id && input.role !== "SOCIO") {
      throw badRequest("O SOCIO respons\xE1vel n\xE3o pode remover o pr\xF3prio papel.");
    }
    const db = await requireDatabase();
    await db.update(users).set({ role: input.role }).where(eq40(users.id, input.userId));
    await recordAudit({
      action: "PAPEL_ALTERADO",
      entityType: "USUARIO",
      entityId: String(input.userId),
      actorUserId: actor.id,
      metadata: { role: input.role }
    });
    return { success: true };
  })
});

// server/features/audit/audit-router.ts
init_schema();
import { desc as desc11, eq as eq41 } from "drizzle-orm";
import { z as z28 } from "zod";
init_database();
var AUDIT_LIST_LIMIT = 200;
var auditRouter = router({
  listByFamily: protectedProcedure.input(z28.object({ familyId: z28.string() })).query(async ({ ctx, input }) => {
    requirePermission(ctx, Permission.AUDIT_LIST_BY_FAMILY);
    await assertFamilyAccess(ctx, input.familyId);
    const db = await requireDatabase();
    return db.select().from(auditLogs).where(eq41(auditLogs.familyId, input.familyId)).orderBy(desc11(auditLogs.createdAt)).limit(AUDIT_LIST_LIMIT);
  })
});

// server/features/people/first-access-router.ts
init_schema();
import bcrypt2 from "bcryptjs";
import { eq as eq43 } from "drizzle-orm";
import { z as z29 } from "zod";
init_db();
init_database();

// server/features/people/first-access-service.ts
init_schema();
import { createHash as createHash5 } from "node:crypto";
import { and as and26, eq as eq42, gt as gt4, isNull as isNull4 } from "drizzle-orm";
function hashFirstAccessToken(token) {
  return createHash5("sha256").update(token).digest("hex");
}
async function findActiveFirstAccessLink(db, token) {
  const [link] = await db.select().from(firstAccessLinks).where(
    and26(
      eq42(firstAccessLinks.tokenHash, hashFirstAccessToken(token)),
      isNull4(firstAccessLinks.consumedAt),
      gt4(firstAccessLinks.expiresAt, /* @__PURE__ */ new Date())
    )
  ).limit(1);
  if (!link) throw notFound("Link inv\xE1lido, expirado ou j\xE1 utilizado.");
  return link;
}
async function assertExistingClientUsable(db, existing, familyId) {
  if (existing.role !== "CLIENTE") {
    throw conflict(
      "J\xE1 existe uma conta de equipe com este e-mail. Use a redefini\xE7\xE3o de senha para acess\xE1-la."
    );
  }
  const [linked] = await db.select({ id: familyAccess.id }).from(familyAccess).where(
    and26(
      eq42(familyAccess.userId, existing.id),
      eq42(familyAccess.familyId, familyId)
    )
  ).limit(1);
  if (!linked) {
    throw conflict(
      "J\xE1 existe uma conta com este e-mail sem v\xEDnculo com esta fam\xEDlia. Contate o s\xF3cio respons\xE1vel."
    );
  }
  return existing.id;
}

// server/features/people/first-access-router.ts
async function resolveFirstAccessUserId(tx, person, email, password) {
  const existing = await getUserByEmail(email);
  if (existing) {
    const userId = await assertExistingClientUsable(tx, existing, person.familyId);
    const passwordHash2 = await bcrypt2.hash(password, BCRYPT_ROUNDS);
    await tx.update(users).set({ passwordHash: passwordHash2 }).where(eq43(users.id, userId));
    return userId;
  }
  const passwordHash = await bcrypt2.hash(password, BCRYPT_ROUNDS);
  const inserted = await tx.insert(users).values({ name: person.fullName ?? null, email, passwordHash, role: "CLIENTE", lastSignedIn: /* @__PURE__ */ new Date() }).onConflictDoNothing().returning({ id: users.id });
  if (inserted[0]) return inserted[0].id;
  const [raced] = await tx.select({ id: users.id, role: users.role }).from(users).where(eq43(users.email, email)).limit(1);
  if (!raced) throw conflict("N\xE3o foi poss\xEDvel concluir o primeiro acesso. Tente novamente.");
  if (raced.role !== "CLIENTE") {
    throw conflict("J\xE1 existe uma conta de equipe com este e-mail. Use a redefini\xE7\xE3o de senha para acess\xE1-la.");
  }
  return raced.id;
}
var firstAccessRouter = router({
  verifyToken: publicProcedure.input(z29.object({ token: z29.string().min(16) })).query(async ({ ctx, input }) => {
    const ip = ctx.req.ip ?? "unknown";
    checkRateLimit(`verify:ip:${ip}`, 20);
    checkRateLimit(`verify:${input.token}`, 10);
    const db = await requireDatabase();
    const link = await findActiveFirstAccessLink(db, input.token);
    const person = await getPersonRecord(link.personId);
    if (!person) throw notFound("Pessoa n\xE3o encontrada.");
    return { personId: person.id, fullName: person.fullName, email: person.email ?? null };
  }),
  setPassword: publicProcedure.input(z29.object({ token: z29.string().min(16), password: passwordSchema })).mutation(async ({ ctx, input }) => {
    const ip = ctx.req.ip ?? "unknown";
    checkRateLimit(`setpwd:ip:${ip}`, 10);
    checkRateLimit(`setpwd:${input.token}`, 10);
    return withAdvisoryLock(requireDatabase(), "FIRST_ACCESS", input.token, async (tx) => {
      const link = await findActiveFirstAccessLink(tx, input.token);
      const person = await getPersonRecord(link.personId);
      if (!person) throw notFound("Pessoa n\xE3o encontrada.");
      if (!person.email) throw badRequest("Pessoa sem e-mail cadastrado. Contate o s\xF3cio.");
      const userId = await resolveFirstAccessUserId(tx, person, person.email.trim().toLowerCase(), input.password);
      await tx.insert(familyAccess).values({ id: createId(), familyId: person.familyId, userId, accessRole: "CLIENTE" }).onConflictDoNothing();
      await tx.update(firstAccessLinks).set({ consumedAt: /* @__PURE__ */ new Date() }).where(eq43(firstAccessLinks.id, link.id));
      await recordAuditSafe({
        action: "PRIMEIRO_ACESSO_SENHA_DEFINIDA",
        entityType: "USUARIO",
        entityId: String(userId),
        actorUserId: userId,
        familyId: person.familyId,
        metadata: { personId: person.id, tokenHash: hashFirstAccessToken(input.token) }
      });
      return { success: true };
    });
  })
});

// server/features/assets/assets-router.ts
import { z as z31 } from "zod";

// server/features/assets/assets-repository.ts
init_schema();
init_database();
import { and as and27, desc as desc12, eq as eq44 } from "drizzle-orm";
async function createAssetRecord(input) {
  const db = await requireDatabase();
  const id = createId();
  await db.insert(otherAssets).values({
    ...input,
    id,
    declaredValue: input.declaredValue.toFixed(2),
    notes: input.notes || null
  });
  return id;
}
async function listAssetRecords(familyId) {
  const db = await requireDatabase();
  return db.select().from(otherAssets).where(eq44(otherAssets.familyId, familyId)).orderBy(desc12(otherAssets.updatedAt));
}
async function getAssetRecord(assetId) {
  const db = await requireDatabase();
  const [result] = await db.select().from(otherAssets).where(eq44(otherAssets.id, assetId)).limit(1);
  return result ?? null;
}
async function updateAssetRecord(input) {
  const db = await requireDatabase();
  const existing = await getAssetRecord(input.assetId);
  if (!existing) throw notFound("Ativo n\xE3o encontrado.");
  await db.update(otherAssets).set({
    category: input.category,
    description: input.description,
    declaredValue: input.declaredValue.toFixed(2),
    ownerPersonId: input.ownerPersonId,
    notes: input.notes || null,
    updatedAt: /* @__PURE__ */ new Date()
  }).where(eq44(otherAssets.id, input.assetId));
  return { assetId: input.assetId };
}
async function removeAssetRecord(familyId, assetId) {
  const db = await requireDatabase();
  const [asset] = await db.select().from(otherAssets).where(and27(eq44(otherAssets.id, assetId), eq44(otherAssets.familyId, familyId))).limit(1);
  if (!asset) throw notFound("Ativo n\xE3o encontrado nesta fam\xEDlia.");
  const docs = await db.select({ id: documents.id }).from(documents).where(
    and27(eq44(documents.entityType, "ATIVO"), eq44(documents.entityId, assetId))
  );
  for (const doc of docs) {
    await db.update(documents).set({ status: "DISPENSADO" }).where(eq44(documents.id, doc.id));
  }
  await db.delete(otherAssets).where(eq44(otherAssets.id, assetId));
  return { archivedDocuments: docs.length };
}

// server/features/assets/assets-types.ts
init_schema();
import { z as z30 } from "zod";
var assetCategorySchema = z30.enum(assetCategoryValues);
var createAssetSchema = z30.object({
  familyId: z30.string().min(1),
  category: assetCategorySchema,
  description: z30.string().min(2).max(240),
  declaredValue: z30.number().finite().positive("Informe o valor declarado (> 0).").max(MAX_DINHEIRO, "Valor declarado acima do limite permitido."),
  ownerPersonId: z30.string().min(1, "Informe o respons\xE1vel pelo ativo."),
  notes: z30.string().max(8e3).optional()
});
var updateAssetSchema = createAssetSchema.omit({ familyId: true }).extend({ assetId: z30.string().min(1) });
var removeAssetSchema = z30.object({
  familyId: z30.string().min(1),
  assetId: z30.string().min(1)
});

// server/features/assets/assets-router.ts
var assetRouter = router({
  list: protectedProcedure.input(z31.object({ familyId: z31.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return listAssetRecords(input.familyId);
  }),
  create: protectedProcedure.input(createAssetSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.ASSET_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    await assertPersonInFamily(input.ownerPersonId, input.familyId);
    const assetId = await createAssetRecord(input);
    await recordAudit({
      action: "ATIVO_CRIADO",
      entityType: "ATIVO",
      entityId: assetId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { category: input.category, description: input.description }
    });
    return { assetId };
  }),
  update: protectedProcedure.input(updateAssetSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.ASSET_UPDATE);
    const asset = await getAssetRecord(input.assetId);
    if (!asset) throw notFound("Ativo n\xE3o encontrado.");
    await assertFamilyAccess(ctx, asset.familyId);
    await assertPersonInFamily(input.ownerPersonId, asset.familyId);
    const result = await updateAssetRecord(input);
    await recordAudit({
      action: "ATIVO_ATUALIZADO",
      entityType: "ATIVO",
      entityId: input.assetId,
      actorUserId: user.id,
      familyId: asset.familyId,
      metadata: { category: input.category, description: input.description }
    });
    return result;
  }),
  remove: protectedProcedure.input(removeAssetSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.ASSET_REMOVE);
    await assertFamilyAccess(ctx, input.familyId);
    const result = await removeAssetRecord(input.familyId, input.assetId);
    await recordAudit({
      action: "ATIVO_EXCLUIDO",
      entityType: "ATIVO",
      entityId: input.assetId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { archivedDocuments: result.archivedDocuments }
    });
    return result;
  })
});

// server/features/proposals/proposal-router.ts
import { z as z33 } from "zod";

// server/features/proposals/proposal-repository.ts
init_schema();
init_database();
import { and as and28, desc as desc13, eq as eq45, inArray as inArray11 } from "drizzle-orm";
async function transitionProposal(proposalId, allowedFrom, values) {
  const db = await requireDatabase();
  const updated = await db.update(financialProposals).set({ ...values, updatedAt: /* @__PURE__ */ new Date() }).where(
    and28(
      eq45(financialProposals.id, proposalId),
      inArray11(financialProposals.status, allowedFrom)
    )
  ).returning({ id: financialProposals.id });
  if (updated.length === 0) {
    throw conflict("Transi\xE7\xE3o de status inv\xE1lida para esta proposta.");
  }
}
async function createProposalRecord(input) {
  const db = await requireDatabase();
  const id = createId();
  await db.insert(financialProposals).values({
    id,
    familyId: input.familyId,
    scopeDescription: input.scopeDescription,
    proposedValue: input.proposedValue.toFixed(2),
    status: "ENVIADA"
  });
  return id;
}
async function listProposalRecords(familyId) {
  const db = await requireDatabase();
  return db.select().from(financialProposals).where(eq45(financialProposals.familyId, familyId)).orderBy(desc13(financialProposals.createdAt));
}
async function getProposalRecord(proposalId) {
  const db = await requireDatabase();
  const [result] = await db.select().from(financialProposals).where(eq45(financialProposals.id, proposalId)).limit(1);
  return result ?? null;
}
async function acceptProposalRecord(proposalId, clientNotes) {
  await transitionProposal(proposalId, ["ENVIADA"], {
    status: "ACEITA",
    clientNotes: clientNotes || null,
    acceptedAt: /* @__PURE__ */ new Date()
  });
}
async function declineProposalRecord(proposalId, clientNotes) {
  await transitionProposal(proposalId, ["ENVIADA"], {
    status: "RECUSADA",
    clientNotes: clientNotes || null
  });
}
async function submitCounterProposalRecord(input) {
  await transitionProposal(input.proposalId, ["ENVIADA"], {
    status: "CONTRAPROPOSTA_RECEBIDA",
    counterProposalValue: input.counterProposalValue.toFixed(2),
    counterProposalNotes: input.counterProposalNotes
  });
}
async function reviewCounterProposalRecord(input) {
  const status = input.decision === "ACEITAR" ? "ACEITA" : "RECUSADA";
  await transitionProposal(input.proposalId, ["CONTRAPROPOSTA_RECEBIDA"], {
    status,
    approvedBySocioId: String(input.socioUserId),
    acceptedAt: input.decision === "ACEITAR" ? /* @__PURE__ */ new Date() : null,
    clientNotes: input.notes || null
  });
}
async function updateProposalRecord(input) {
  const setValues = {};
  if (input.scopeDescription !== void 0) {
    setValues.scopeDescription = input.scopeDescription;
  }
  if (input.proposedValue !== void 0) {
    setValues.proposedValue = input.proposedValue.toFixed(2);
  }
  await transitionProposal(input.proposalId, ["RASCUNHO", "ENVIADA"], setValues);
}
async function reopenProposalRecord(proposalId) {
  await transitionProposal(proposalId, ["ACEITA", "RECUSADA"], {
    status: "ENVIADA",
    acceptedAt: null,
    approvedBySocioId: null
  });
}
async function removeProposalRecord(proposalId) {
  const db = await requireDatabase();
  await db.delete(financialProposals).where(eq45(financialProposals.id, proposalId));
}

// server/features/proposals/proposal-types.ts
import { z as z32 } from "zod";
var createProposalSchema = z32.object({
  familyId: z32.string().min(1),
  scopeDescription: z32.string().min(10, "Descri\xE7\xE3o do escopo de trabalho deve ter ao menos 10 caracteres."),
  proposedValue: z32.number().positive("Valor da proposta deve ser maior que zero.")
});
var acceptProposalSchema = z32.object({
  proposalId: z32.string().min(1),
  clientNotes: z32.string().max(1e3).optional()
});
var declineProposalSchema = z32.object({
  proposalId: z32.string().min(1),
  clientNotes: z32.string().max(1e3).optional()
});
var counterProposalSchema = z32.object({
  proposalId: z32.string().min(1),
  counterProposalValue: z32.number().positive("Valor da contraproposta deve ser maior que zero."),
  counterProposalNotes: z32.string().min(3, "Justificativa da contraproposta \xE9 obrigat\xF3ria.").max(1e3)
});
var reviewCounterProposalSchema = z32.object({
  proposalId: z32.string().min(1),
  decision: z32.enum(["ACEITAR", "RECUSAR"]),
  notes: z32.string().max(1e3).optional()
});
var updateProposalSchema = z32.object({
  proposalId: z32.string().min(1),
  scopeDescription: z32.string().min(10).optional(),
  proposedValue: z32.number().positive().optional()
});
var reopenProposalSchema = z32.object({
  proposalId: z32.string().min(1)
});
var removeProposalSchema = z32.object({
  proposalId: z32.string().min(1)
});

// server/features/proposals/proposal-client-procedures.ts
var proposalClientProcedures = {
  accept: protectedProcedure.input(acceptProposalSchema).mutation(async ({ ctx, input }) => {
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira n\xE3o encontrada.");
    const user = await assertFamilyAccess(ctx, proposal.familyId);
    await acceptProposalRecord(input.proposalId, input.clientNotes);
    await recordAudit({
      action: "PROPOSTA_FINANCEIRA_ACEITA",
      entityType: "PROPOSTA_FINANCEIRA",
      entityId: input.proposalId,
      actorUserId: user.id,
      familyId: proposal.familyId
    });
    return { success: true };
  }),
  decline: protectedProcedure.input(declineProposalSchema).mutation(async ({ ctx, input }) => {
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira n\xE3o encontrada.");
    const user = await assertFamilyAccess(ctx, proposal.familyId);
    await declineProposalRecord(input.proposalId, input.clientNotes);
    await recordAudit({
      action: "PROPOSTA_FINANCEIRA_RECUSADA",
      entityType: "PROPOSTA_FINANCEIRA",
      entityId: input.proposalId,
      actorUserId: user.id,
      familyId: proposal.familyId
    });
    return { success: true };
  }),
  counterProposal: protectedProcedure.input(counterProposalSchema).mutation(async ({ ctx, input }) => {
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira n\xE3o encontrada.");
    const user = await assertFamilyAccess(ctx, proposal.familyId);
    await submitCounterProposalRecord(input);
    await recordAudit({
      action: "CONTRAPROPOSTA_ENVIADA",
      entityType: "PROPOSTA_FINANCEIRA",
      entityId: input.proposalId,
      actorUserId: user.id,
      familyId: proposal.familyId,
      metadata: {
        counterProposalValue: input.counterProposalValue,
        notes: input.counterProposalNotes
      }
    });
    return { success: true };
  })
};

// server/features/proposals/proposal-router.ts
var proposalRouter = router({
  list: protectedProcedure.input(z33.object({ familyId: z33.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return listProposalRecords(input.familyId);
  }),
  create: protectedProcedure.input(createProposalSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPOSAL_CREATE);
    await assertFamilyAccess(ctx, input.familyId);
    const proposalId = await createProposalRecord(input);
    await recordAudit({
      action: "PROPOSTA_FINANCEIRA_CRIADA",
      entityType: "PROPOSTA_FINANCEIRA",
      entityId: proposalId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { proposedValue: input.proposedValue }
    });
    return { proposalId };
  }),
  ...proposalClientProcedures,
  reviewCounterProposal: protectedProcedure.input(reviewCounterProposalSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPOSAL_REVIEW_COUNTER);
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira n\xE3o encontrada.");
    await assertFamilyAccess(ctx, proposal.familyId);
    await reviewCounterProposalRecord({
      proposalId: input.proposalId,
      decision: input.decision,
      socioUserId: user.id,
      notes: input.notes
    });
    const action = input.decision === "ACEITAR" ? "CONTRAPROPOSTA_ACEITA_PELO_SOCIO" : "CONTRAPROPOSTA_RECUSADA_PELO_SOCIO";
    await recordAudit({
      action,
      entityType: "PROPOSTA_FINANCEIRA",
      entityId: input.proposalId,
      actorUserId: user.id,
      familyId: proposal.familyId,
      metadata: { decision: input.decision, notes: input.notes || "" }
    });
    return { success: true };
  }),
  update: protectedProcedure.input(updateProposalSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPOSAL_UPDATE);
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira n\xE3o encontrada.");
    await assertFamilyAccess(ctx, proposal.familyId);
    await updateProposalRecord(input);
    await recordAudit({
      action: "PROPOSTA_FINANCEIRA_ATUALIZADA",
      entityType: "PROPOSTA_FINANCEIRA",
      entityId: input.proposalId,
      actorUserId: user.id,
      familyId: proposal.familyId,
      metadata: input
    });
    return { success: true };
  }),
  reopen: protectedProcedure.input(reopenProposalSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPOSAL_UPDATE);
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira n\xE3o encontrada.");
    await assertFamilyAccess(ctx, proposal.familyId);
    await reopenProposalRecord(input.proposalId);
    await recordAudit({
      action: "PROPOSTA_FINANCEIRA_REABERTA",
      entityType: "PROPOSTA_FINANCEIRA",
      entityId: input.proposalId,
      actorUserId: user.id,
      familyId: proposal.familyId
    });
    return { success: true };
  }),
  remove: protectedProcedure.input(removeProposalSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.PROPOSAL_REMOVE);
    const proposal = await getProposalRecord(input.proposalId);
    if (!proposal) throw notFound("Proposta financeira n\xE3o encontrada.");
    await assertFamilyAccess(ctx, proposal.familyId);
    await removeProposalRecord(input.proposalId);
    await recordAudit({
      action: "PROPOSTA_FINANCEIRA_EXCLUIDA",
      entityType: "PROPOSTA_FINANCEIRA",
      entityId: input.proposalId,
      actorUserId: user.id,
      familyId: proposal.familyId
    });
    return { success: true };
  })
});

// server/features/leads/lead-router.ts
var leadRouter = router({
  create: publicProcedure.input(leadCreateSchema).mutation(async ({ ctx, input }) => {
    checkRateLimit(`lead:create:${ctx.req.ip ?? "unknown"}`, 10);
    const result = await createLeadRecord(input);
    await recordAuditSafe({
      action: "LEAD_CRIADO",
      entityType: "LEAD",
      entityId: result.id,
      metadata: { source: "public_form" }
    });
    return result;
  }),
  list: protectedProcedure.query(async ({ ctx }) => {
    requirePermission(ctx, Permission.LEAD_LIST);
    return listLeadRecords();
  }),
  accept: protectedProcedure.input(leadAcceptSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.LEAD_ACCEPT);
    const result = await acceptLeadRecord(input, user.id);
    await recordAuditSafe({
      action: "INTERESSADO_ACEITO",
      entityType: "FAMILIA",
      entityId: result.familyId,
      actorUserId: user.id,
      familyId: result.familyId
    });
    return result;
  }),
  reject: protectedProcedure.input(leadRejectSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.LEAD_REJECT);
    const result = await rejectLeadRecord(input.leadId, user.id, input.reviewNote);
    await recordAuditSafe({
      action: "INTERESSADO_RECUSADO",
      entityType: "INTERESSADO",
      entityId: input.leadId,
      actorUserId: user.id
    });
    return result;
  })
});

// server/features/certidoes/certidao-router.ts
import { z as z34 } from "zod";
var certidaoRouter = router({
  list: protectedProcedure.input(z34.object({ familyId: z34.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return listCertidaoRecords(input.familyId);
  }),
  summary: protectedProcedure.input(z34.object({ familyId: z34.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return getProjectAlertSummary(input.familyId);
  }),
  generate: protectedProcedure.input(z34.object({ familyId: z34.string() })).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.CERTIDAO_GENERATE);
    await assertFamilyAccess(ctx, input.familyId);
    const created = await ensureFamilyCertidoes(input.familyId);
    await recordAudit({
      action: "CERTIDOES_GERADAS",
      entityType: "FAMILIA",
      entityId: input.familyId,
      actorUserId: user.id,
      familyId: input.familyId,
      metadata: { created }
    });
    return { created };
  }),
  updateStatus: protectedProcedure.input(certidaoUpdateSchema).mutation(async ({ ctx, input }) => {
    const user = requirePermission(ctx, Permission.CERTIDAO_UPDATE_STATUS);
    const certidao = await getCertidaoRecord(input.certidaoId);
    if (!certidao) throw notFound("Certid\xE3o n\xE3o encontrada.");
    await assertFamilyAccess(ctx, certidao.familyId);
    await updateCertidaoRecord(input);
    await recordAudit({
      action: "CERTIDAO_STATUS_ATUALIZADO",
      entityType: "CERTIDAO",
      entityId: input.certidaoId,
      actorUserId: user.id,
      familyId: certidao.familyId,
      metadata: {
        type: certidao.type,
        status: input.status ?? certidao.status,
        validUntil: input.validUntil ?? certidao.validUntil ?? ""
      }
    });
    return { success: true };
  })
});

// server/features/calculations/calculations-router.ts
import { z as z35 } from "zod";

// server/features/calculations/calculations-repository.ts
init_schema();
init_database();
import { eq as eq47 } from "drizzle-orm";

// server/features/setup/itcmd-repository.ts
init_schema();
init_database();
import { eq as eq46, sql as sql7 } from "drizzle-orm";

// shared/domain/itcmd-seed-part-a.ts
var ITCMD_BASELINE_PART_A = {
  AC: [
    { uf: "AC", bracketOrder: 1, limitValue: 5e4, rate: 0 },
    { uf: "AC", bracketOrder: 2, limitValue: 15e5, rate: 4 },
    { uf: "AC", bracketOrder: 3, limitValue: 25e5, rate: 5 },
    { uf: "AC", bracketOrder: 4, limitValue: 35e5, rate: 6 },
    { uf: "AC", bracketOrder: 5, limitValue: 999999999, rate: 7 }
  ],
  AL: [{ uf: "AL", bracketOrder: 1, limitValue: 999999999, rate: 4 }],
  AM: [
    { uf: "AM", bracketOrder: 1, limitValue: 4e5, rate: 0 },
    { uf: "AM", bracketOrder: 2, limitValue: 2e6, rate: 2 },
    { uf: "AM", bracketOrder: 3, limitValue: 6e6, rate: 3 },
    { uf: "AM", bracketOrder: 4, limitValue: 999999999, rate: 4 }
  ],
  AP: [
    { uf: "AP", bracketOrder: 1, limitValue: 5e3, rate: 2, indexedUnitName: "UPF-AP", indexedUnitValue: 4.6802 },
    { uf: "AP", bracketOrder: 2, limitValue: 5e4, rate: 3, indexedUnitName: "UPF-AP", indexedUnitValue: 4.6802 },
    { uf: "AP", bracketOrder: 3, limitValue: 1e5, rate: 4, indexedUnitName: "UPF-AP", indexedUnitValue: 4.6802 },
    { uf: "AP", bracketOrder: 4, limitValue: 2e5, rate: 5, indexedUnitName: "UPF-AP", indexedUnitValue: 4.6802 },
    { uf: "AP", bracketOrder: 5, limitValue: 999999999, rate: 6, indexedUnitName: "UPF-AP", indexedUnitValue: 4.6802 }
  ],
  BA: [
    { uf: "BA", bracketOrder: 1, limitValue: 1e5, rate: 0 },
    { uf: "BA", bracketOrder: 2, limitValue: 2e5, rate: 4 },
    { uf: "BA", bracketOrder: 3, limitValue: 3e5, rate: 6 },
    { uf: "BA", bracketOrder: 4, limitValue: 999999999, rate: 8 }
  ],
  CE: [
    { uf: "CE", bracketOrder: 1, limitValue: 7e3, rate: 0, indexedUnitName: "Ufirce", indexedUnitValue: 6.02969 },
    { uf: "CE", bracketOrder: 2, limitValue: 1e4, rate: 2, indexedUnitName: "Ufirce", indexedUnitValue: 6.02969 },
    { uf: "CE", bracketOrder: 3, limitValue: 2e4, rate: 4, indexedUnitName: "Ufirce", indexedUnitValue: 6.02969 },
    { uf: "CE", bracketOrder: 4, limitValue: 4e4, rate: 6, indexedUnitName: "Ufirce", indexedUnitValue: 6.02969 },
    { uf: "CE", bracketOrder: 5, limitValue: 999999999, rate: 8, indexedUnitName: "Ufirce", indexedUnitValue: 6.02969 }
  ],
  DF: [
    { uf: "DF", bracketOrder: 1, limitValue: 157831494e-2, rate: 4 },
    { uf: "DF", bracketOrder: 2, limitValue: 315662987e-2, rate: 5 },
    { uf: "DF", bracketOrder: 3, limitValue: 999999999, rate: 6 }
  ],
  ES: [{ uf: "ES", bracketOrder: 1, limitValue: 999999999, rate: 4 }],
  GO: [
    { uf: "GO", bracketOrder: 1, limitValue: 25e3, rate: 2 },
    { uf: "GO", bracketOrder: 2, limitValue: 2e5, rate: 4 },
    { uf: "GO", bracketOrder: 3, limitValue: 6e5, rate: 6 },
    { uf: "GO", bracketOrder: 4, limitValue: 999999999, rate: 8 }
  ],
  MA: [
    { uf: "MA", bracketOrder: 1, limitValue: 48576, rate: 0 },
    { uf: "MA", bracketOrder: 2, limitValue: 3e5, rate: 3 },
    { uf: "MA", bracketOrder: 3, limitValue: 6e5, rate: 4 },
    { uf: "MA", bracketOrder: 4, limitValue: 9e5, rate: 5 },
    { uf: "MA", bracketOrder: 5, limitValue: 12e5, rate: 6 },
    { uf: "MA", bracketOrder: 6, limitValue: 999999999, rate: 7 }
  ],
  MG: [{ uf: "MG", bracketOrder: 1, limitValue: 999999999, rate: 5 }],
  MS: [
    { uf: "MS", bracketOrder: 1, limitValue: 1e5, rate: 0 },
    { uf: "MS", bracketOrder: 2, limitValue: 999999999, rate: 6 }
  ]
};

// shared/domain/itcmd-seed-part-b.ts
var ITCMD_BASELINE_PART_B = {
  MT: [
    { uf: "MT", bracketOrder: 1, limitValue: 1500, rate: 0, indexedUnitName: "UPF-MT", indexedUnitValue: 250.83 },
    { uf: "MT", bracketOrder: 2, limitValue: 4e3, rate: 2, indexedUnitName: "UPF-MT", indexedUnitValue: 250.83 },
    { uf: "MT", bracketOrder: 3, limitValue: 8e3, rate: 4, indexedUnitName: "UPF-MT", indexedUnitValue: 250.83 },
    { uf: "MT", bracketOrder: 4, limitValue: 16e3, rate: 6, indexedUnitName: "UPF-MT", indexedUnitValue: 250.83 },
    { uf: "MT", bracketOrder: 5, limitValue: 999999999, rate: 8, indexedUnitName: "UPF-MT", indexedUnitValue: 250.83 }
  ],
  PA: [
    { uf: "PA", bracketOrder: 1, limitValue: 15e3, rate: 2, indexedUnitName: "UPF-PA", indexedUnitValue: 4.8013 },
    { uf: "PA", bracketOrder: 2, limitValue: 5e4, rate: 3, indexedUnitName: "UPF-PA", indexedUnitValue: 4.8013 },
    { uf: "PA", bracketOrder: 3, limitValue: 15e4, rate: 4, indexedUnitName: "UPF-PA", indexedUnitValue: 4.8013 },
    { uf: "PA", bracketOrder: 4, limitValue: 35e4, rate: 5, indexedUnitName: "UPF-PA", indexedUnitValue: 4.8013 },
    { uf: "PA", bracketOrder: 5, limitValue: 999999999, rate: 6, indexedUnitName: "UPF-PA", indexedUnitValue: 4.8013 }
  ],
  PB: [
    { uf: "PB", bracketOrder: 1, limitValue: 125e3, rate: 2 },
    { uf: "PB", bracketOrder: 2, limitValue: 4e5, rate: 4 },
    { uf: "PB", bracketOrder: 3, limitValue: 1e6, rate: 6 },
    { uf: "PB", bracketOrder: 4, limitValue: 999999999, rate: 8 }
  ],
  PE: [
    { uf: "PE", bracketOrder: 1, limitValue: 5e4, rate: 0 },
    { uf: "PE", bracketOrder: 2, limitValue: 317412.45, rate: 2 },
    { uf: "PE", bracketOrder: 3, limitValue: 476118.68, rate: 4 },
    { uf: "PE", bracketOrder: 4, limitValue: 634824.91, rate: 6 },
    { uf: "PE", bracketOrder: 5, limitValue: 999999999, rate: 8 }
  ],
  PI: [
    { uf: "PI", bracketOrder: 1, limitValue: 1e4, rate: 2, indexedUnitName: "UPF-PI", indexedUnitValue: 4.74 },
    { uf: "PI", bracketOrder: 2, limitValue: 15e4, rate: 4, indexedUnitName: "UPF-PI", indexedUnitValue: 4.74 },
    { uf: "PI", bracketOrder: 3, limitValue: 999999999, rate: 6, indexedUnitName: "UPF-PI", indexedUnitValue: 4.74 }
  ],
  PR: [{ uf: "PR", bracketOrder: 1, limitValue: 999999999, rate: 4 }],
  RJ: [
    { uf: "RJ", bracketOrder: 1, limitValue: 7e4, rate: 4, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
    { uf: "RJ", bracketOrder: 2, limitValue: 1e5, rate: 4.5, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
    { uf: "RJ", bracketOrder: 3, limitValue: 2e5, rate: 5, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
    { uf: "RJ", bracketOrder: 4, limitValue: 3e5, rate: 6, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
    { uf: "RJ", bracketOrder: 5, limitValue: 4e5, rate: 7, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 },
    { uf: "RJ", bracketOrder: 6, limitValue: 999999999, rate: 8, indexedUnitName: "UFIR-RJ", indexedUnitValue: 4.7508 }
  ],
  RN: [
    { uf: "RN", bracketOrder: 1, limitValue: 5e5, rate: 3 },
    { uf: "RN", bracketOrder: 2, limitValue: 1e6, rate: 4 },
    { uf: "RN", bracketOrder: 3, limitValue: 3e6, rate: 5 },
    { uf: "RN", bracketOrder: 4, limitValue: 999999999, rate: 6 }
  ],
  RO: [
    { uf: "RO", bracketOrder: 1, limitValue: 1250, rate: 2, indexedUnitName: "UPF", indexedUnitValue: 119.14 },
    { uf: "RO", bracketOrder: 2, limitValue: 6170, rate: 3, indexedUnitName: "UPF", indexedUnitValue: 119.14 },
    { uf: "RO", bracketOrder: 3, limitValue: 999999999, rate: 4, indexedUnitName: "UPF", indexedUnitValue: 119.14 }
  ],
  RR: [{ uf: "RR", bracketOrder: 1, limitValue: 999999999, rate: 4 }],
  RS: [
    { uf: "RS", bracketOrder: 1, limitValue: 2e3, rate: 0, indexedUnitName: "UPF", indexedUnitValue: 27.13 },
    { uf: "RS", bracketOrder: 2, limitValue: 1e4, rate: 3, indexedUnitName: "UPF", indexedUnitValue: 27.13 },
    { uf: "RS", bracketOrder: 3, limitValue: 3e4, rate: 4, indexedUnitName: "UPF", indexedUnitValue: 27.13 },
    { uf: "RS", bracketOrder: 4, limitValue: 5e4, rate: 5, indexedUnitName: "UPF", indexedUnitValue: 27.13 },
    { uf: "RS", bracketOrder: 5, limitValue: 999999999, rate: 6, indexedUnitName: "UPF", indexedUnitValue: 27.13 }
  ],
  SC: [
    { uf: "SC", bracketOrder: 1, limitValue: 2e4, rate: 1 },
    { uf: "SC", bracketOrder: 2, limitValue: 5e4, rate: 3 },
    { uf: "SC", bracketOrder: 3, limitValue: 15e4, rate: 5 },
    { uf: "SC", bracketOrder: 4, limitValue: 999999999, rate: 7 }
  ],
  SE: [
    { uf: "SE", bracketOrder: 1, limitValue: 500, rate: 0, indexedUnitName: "UFP", indexedUnitValue: 72.61 },
    { uf: "SE", bracketOrder: 2, limitValue: 2417, rate: 3, indexedUnitName: "UFP", indexedUnitValue: 72.61 },
    { uf: "SE", bracketOrder: 3, limitValue: 12086, rate: 6, indexedUnitName: "UFP", indexedUnitValue: 72.61 },
    { uf: "SE", bracketOrder: 4, limitValue: 999999999, rate: 8, indexedUnitName: "UFP", indexedUnitValue: 72.61 }
  ],
  SP: [{ uf: "SP", bracketOrder: 1, limitValue: 999999999, rate: 4, indexedUnitName: "UFESP", indexedUnitValue: 35.36 }],
  TO: [
    { uf: "TO", bracketOrder: 1, limitValue: 25e3, rate: 0 },
    { uf: "TO", bracketOrder: 2, limitValue: 1e5, rate: 2 },
    { uf: "TO", bracketOrder: 3, limitValue: 5e5, rate: 4 },
    { uf: "TO", bracketOrder: 4, limitValue: 2e6, rate: 6 },
    { uf: "TO", bracketOrder: 5, limitValue: 999999999, rate: 8 }
  ]
};

// shared/domain/itcmd-seed-data.ts
var DEFAULT_ITCMD_BASELINE = {
  ...ITCMD_BASELINE_PART_A,
  ...ITCMD_BASELINE_PART_B
};
function getBaselineBracketsForUf(uf) {
  const norm = uf.trim().toUpperCase();
  if (DEFAULT_ITCMD_BASELINE[norm]) {
    return DEFAULT_ITCMD_BASELINE[norm];
  }
  return [{ uf: norm, bracketOrder: 1, limitValue: 999999999, rate: 4 }];
}

// server/features/setup/itcmd-repository.ts
async function ensureItcmdTable() {
  try {
    const db = await requireDatabase();
    await db.execute(sql7`
      CREATE TABLE IF NOT EXISTS "itcmdBrackets" (
        "id" varchar(36) PRIMARY KEY NOT NULL,
        "uf" varchar(2) NOT NULL,
        "bracketOrder" integer NOT NULL,
        "limitValue" numeric(15, 2) NOT NULL,
        "rate" numeric(6, 4) NOT NULL,
        "accumulatedTax" numeric(15, 2) DEFAULT 0.00 NOT NULL,
        "deductionValue" numeric(15, 2) DEFAULT 0.00 NOT NULL,
        "indexedUnitName" varchar(30),
        "indexedUnitValue" numeric(10, 4),
        "updatedAt" timestamp DEFAULT now() NOT NULL
      );
      CREATE INDEX IF NOT EXISTS "itcmd_brackets_uf_idx" ON "itcmdBrackets" ("uf");
    `);
  } catch {
  }
}
async function getBracketsByUf(uf) {
  const normUf = uf.trim().toUpperCase();
  try {
    const db = await requireDatabase();
    const rows = await db.select().from(itcmdBrackets).where(eq46(itcmdBrackets.uf, normUf));
    if (!rows || rows.length === 0) {
      return getBaselineBracketsForUf(normUf);
    }
    return rows.map((row) => ({
      id: row.id,
      uf: row.uf,
      bracketOrder: row.bracketOrder,
      limitValue: Number(row.limitValue),
      rate: Number(row.rate),
      accumulatedTax: Number(row.accumulatedTax || 0),
      deductionValue: Number(row.deductionValue || 0),
      indexedUnitName: row.indexedUnitName,
      indexedUnitValue: row.indexedUnitValue ? Number(row.indexedUnitValue) : null
    }));
  } catch {
    await ensureItcmdTable();
    return getBaselineBracketsForUf(normUf);
  }
}
async function saveUfPolicy(uf, brackets) {
  const normUf = uf.trim().toUpperCase();
  await ensureItcmdTable();
  const db = await requireDatabase();
  await db.transaction(async (tx) => {
    await tx.delete(itcmdBrackets).where(eq46(itcmdBrackets.uf, normUf));
    if (brackets.length > 0) {
      await tx.insert(itcmdBrackets).values(
        brackets.map((bracket, idx) => ({
          id: createId(),
          uf: normUf,
          bracketOrder: idx + 1,
          limitValue: String(bracket.limitValue),
          rate: String(bracket.rate),
          accumulatedTax: String(bracket.accumulatedTax || 0),
          deductionValue: String(bracket.deductionValue || 0),
          indexedUnitName: bracket.indexedUnitName ?? null,
          indexedUnitValue: bracket.indexedUnitValue ? String(bracket.indexedUnitValue) : null,
          updatedAt: /* @__PURE__ */ new Date()
        }))
      );
    }
  });
  return getBracketsByUf(normUf);
}

// server/features/calculations/calculations-repository.ts
async function listFamilyPropertyOwners(familyId) {
  const db = await requireDatabase();
  return db.select({
    propertyId: propertyOwners.propertyId,
    personId: propertyOwners.personId,
    companyId: propertyOwners.companyId,
    ownershipPercentage: propertyOwners.ownershipPercentage
  }).from(propertyOwners).innerJoin(properties, eq47(properties.id, propertyOwners.propertyId)).where(eq47(properties.familyId, familyId));
}
async function listFamilyCompanyShares(familyId) {
  const db = await requireDatabase();
  return db.select({
    companyId: companyStakeholders.companyId,
    personId: companyStakeholders.personId,
    percentage: companyStakeholders.percentage
  }).from(companyStakeholders).innerJoin(companies, eq47(companies.id, companyStakeholders.companyId)).where(eq47(companies.familyId, familyId));
}
async function loadItcmdBracketsByUf(ufs) {
  const normalized = ufs.map((uf) => uf?.trim().toUpperCase()).filter((uf) => Boolean(uf));
  const uniqueUfs = Array.from(/* @__PURE__ */ new Set(["SP", ...normalized]));
  const entries2 = await Promise.all(
    uniqueUfs.map(async (uf) => [uf, await getBracketsByUf(uf)])
  );
  return Object.fromEntries(entries2);
}
async function getFamilyCalculationsData(familyId) {
  const [people2, propertyRows, owners, companyRows, shares, assets] = await Promise.all([
    listPeopleByFamily(familyId),
    listPropertyRecords(familyId),
    listFamilyPropertyOwners(familyId),
    listCompanyRecords(familyId),
    listFamilyCompanyShares(familyId),
    listAssetRecords(familyId)
  ]);
  const itcmdBracketsByUf = await loadItcmdBracketsByUf([
    ...people2.map((person) => person.uf),
    ...propertyRows.map((property) => property.uf)
  ]);
  return {
    people: people2.map((person) => ({
      id: person.id,
      fullName: person.fullName,
      vinculo: person.vinculo,
      isPrimaryContact: person.isPrimaryContact,
      uf: person.uf
    })),
    properties: propertyRows,
    owners,
    companies: companyRows,
    shares: shares.filter((share) => share.personId !== null),
    assets,
    itcmdBracketsByUf
  };
}

// server/features/calculations/calculations-router.ts
var calculationsRouter = router({
  /** Base dos cálculos patrimoniais e tributários do projeto (aba «Cálculos»). */
  getData: protectedProcedure.input(z35.object({ familyId: z35.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    return getFamilyCalculationsData(input.familyId);
  })
});

// server/features/address/address-router.ts
import { z as z36 } from "zod";

// server/features/address/viacep-client.ts
var TIMEOUT_MS = 4e3;
var USER_AGENT = "LWOS-App/1.0 (Family Office Platform; contato@lucathi.com.br)";
function sanitizeCep(raw2) {
  const digits = raw2.replace(/\D/g, "");
  return digits.length === 8 ? digits : null;
}
async function fetchWithTimeout(url, timeoutMs, headers) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal, headers });
  } finally {
    clearTimeout(timer);
  }
}
async function fetchFromViaCep(cleanCep) {
  try {
    const url = `https://viacep.com.br/ws/${cleanCep}/json/`;
    const response = await fetchWithTimeout(url, TIMEOUT_MS);
    if (!response.ok) return null;
    const payload = await response.json();
    if (payload.erro === true || payload.erro === "true") return null;
    return {
      cep: cleanCep,
      street: (payload.logradouro ?? "").trim(),
      complement: (payload.complemento ?? "").trim(),
      district: (payload.bairro ?? "").trim(),
      city: (payload.localidade ?? "").trim(),
      uf: (payload.uf ?? "").trim().toUpperCase(),
      source: "VIACEP"
    };
  } catch {
    return null;
  }
}
async function fetchFromBrasilApi(cleanCep) {
  try {
    const url = `https://brasilapi.com.br/api/cep/v1/${cleanCep}`;
    const response = await fetchWithTimeout(url, TIMEOUT_MS, { "User-Agent": USER_AGENT });
    if (!response.ok) return null;
    const payload = await response.json();
    return {
      cep: cleanCep,
      street: (payload.street ?? "").trim(),
      complement: "",
      district: (payload.neighborhood ?? "").trim(),
      city: (payload.city ?? "").trim(),
      uf: (payload.state ?? "").trim().toUpperCase(),
      source: "BRASILAPI"
    };
  } catch {
    return null;
  }
}
async function lookupAddressByCep(rawCep) {
  const cleanCep = sanitizeCep(rawCep);
  if (!cleanCep) return null;
  const viaCepResult = await fetchFromViaCep(cleanCep);
  if (viaCepResult) return viaCepResult;
  return fetchFromBrasilApi(cleanCep);
}

// server/features/address/address-router.ts
var addressRouter = router({
  lookupCep: protectedProcedure.input(z36.object({ cep: z36.string().min(1, "Informe o CEP.") })).query(async ({ input }) => {
    return lookupAddressByCep(input.cep);
  })
});

// server/features/birthdays/birthday-router.ts
import { TRPCError as TRPCError6 } from "@trpc/server";

// server/features/birthdays/birthday-repository.ts
init_schema();
init_database();
import { asc as asc2, eq as eq48 } from "drizzle-orm";
async function listProjectBirthdays() {
  try {
    const db = await requireDatabase();
    return await db.select({
      id: people.id,
      fullName: people.fullName,
      birthDate: people.birthDate,
      vinculo: people.vinculo,
      projectName: families.name
    }).from(people).leftJoin(families, eq48(people.familyId, families.id)).orderBy(asc2(people.fullName));
  } catch (cause) {
    throw new Error("N\xE3o foi poss\xEDvel consultar os anivers\xE1rios dos projetos.", {
      cause
    });
  }
}

// server/features/birthdays/birthday-router.ts
var birthdayRouter = router({
  list: protectedProcedure.query(({ ctx }) => {
    if (ctx.user?.role !== "SOCIO") {
      throw new TRPCError6({
        code: "FORBIDDEN",
        message: "Acesso restrito ao perfil S\xF3cio."
      });
    }
    return listProjectBirthdays();
  })
});

// server/features/setup/itcmd-router.ts
import { z as z37 } from "zod";

// shared/domain/itcmd-engine.ts
function convertIndexedLimits(brackets) {
  return brackets.map((bracket) => {
    const unitVal = Number(bracket.indexedUnitValue);
    if (unitVal && unitVal > 0 && bracket.indexedUnitName) {
      return {
        ...bracket,
        limitValue: round2(Number(bracket.limitValue) * unitVal),
        deductionValue: bracket.deductionValue ? round2(Number(bracket.deductionValue) * unitVal) : 0
      };
    }
    return { ...bracket, limitValue: Number(bracket.limitValue) };
  });
}
function normalizeRatePercent(rawRate) {
  const numRate = Number(rawRate) || 0;
  return numRate > 0 && numRate <= 0.2 ? round2(numRate * 100) : numRate;
}
function evaluateBracketSlice(bracket, isLast, base, remaining, prevLimit) {
  const limit = Number(bracket.limitValue);
  const bracketCeiling = isLast && limit <= prevLimit ? Infinity : limit;
  const sliceCapacity = bracketCeiling - prevLimit;
  if (remaining <= 0 || sliceCapacity <= 0) {
    return { slice: null, nextLimit: prevLimit, tax: 0, used: 0 };
  }
  const sliceBase = Math.min(remaining, sliceCapacity);
  const ratePct = normalizeRatePercent(bracket.rate);
  const tax = round2(sliceBase * ratePct / 100);
  return {
    slice: {
      order: bracket.bracketOrder,
      fromValue: prevLimit,
      toValue: bracketCeiling === Infinity ? base : bracketCeiling,
      sliceBase: round2(sliceBase),
      rate: ratePct,
      taxAmount: tax
    },
    nextLimit: bracketCeiling,
    tax,
    used: sliceBase
  };
}
function calculateItcmdForUf(patrimony, rawBrackets) {
  const base = Math.max(0, Number(patrimony) || 0);
  if (!rawBrackets || rawBrackets.length === 0 || base === 0) {
    return { uf: rawBrackets[0]?.uf ?? "", patrimonyBase: base, totalTax: 0, effectiveRate: 0, slices: [] };
  }
  const sorted = [...convertIndexedLimits(rawBrackets)].sort((left, right) => left.bracketOrder - right.bracketOrder);
  const slices = [];
  let remaining = base;
  let prevLimit = 0;
  let totalTax = 0;
  sorted.forEach((bracket, index2) => {
    const step = evaluateBracketSlice(bracket, index2 === sorted.length - 1, base, remaining, prevLimit);
    if (!step.slice) return;
    slices.push(step.slice);
    totalTax = round2(totalTax + step.tax);
    remaining = Math.max(0, remaining - step.used);
    prevLimit = step.nextLimit;
  });
  const first = rawBrackets[0];
  return {
    uf: first.uf,
    patrimonyBase: round2(base),
    totalTax,
    effectiveRate: round2(totalTax / base * 100),
    slices,
    indexedUnitName: first.indexedUnitName,
    indexedUnitValue: first.indexedUnitValue ? Number(first.indexedUnitValue) : null
  };
}

// server/features/setup/itcmd-router.ts
var UFS2 = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO"
];
var bracketInputSchema = z37.object({
  bracketOrder: z37.number().int().min(1),
  limitValue: z37.number().min(0),
  rate: z37.number().min(0).max(100),
  accumulatedTax: z37.number().optional().default(0),
  deductionValue: z37.number().optional().default(0),
  indexedUnitName: z37.string().nullable().optional(),
  indexedUnitValue: z37.number().nullable().optional()
});
var itcmdRouter = router({
  listUfs: adminProcedure.query(async () => {
    const list = await Promise.all(
      UFS2.map(async (uf) => {
        const brackets = await getBracketsByUf(uf);
        const rates = brackets.map((bracket) => bracket.rate);
        return {
          uf,
          bracketCount: brackets.length,
          minRate: rates.length > 0 ? Math.min(...rates) : 4,
          maxRate: rates.length > 0 ? Math.max(...rates) : 4,
          indexedUnitName: brackets[0]?.indexedUnitName ?? null,
          indexedUnitValue: brackets[0]?.indexedUnitValue ?? null
        };
      })
    );
    return list;
  }),
  getByUf: adminProcedure.input(z37.object({ uf: z37.string().min(2).max(2) })).query(async ({ input }) => {
    const brackets = await getBracketsByUf(input.uf);
    return { uf: input.uf.toUpperCase(), brackets };
  }),
  updatePolicy: adminProcedure.input(
    z37.object({
      uf: z37.string().min(2).max(2),
      brackets: z37.array(bracketInputSchema)
    })
  ).mutation(async ({ input }) => {
    const updated = await saveUfPolicy(input.uf, input.brackets);
    return { uf: input.uf.toUpperCase(), brackets: updated };
  }),
  calculate: adminProcedure.input(
    z37.object({
      uf: z37.string().min(2).max(2),
      patrimony: z37.number().min(0)
    })
  ).query(async ({ input }) => {
    const brackets = await getBracketsByUf(input.uf);
    return calculateItcmdForUf(input.patrimony, brackets);
  })
});

// server/features/setup/setup-router.ts
var setupRouter = router({
  itcmd: itcmdRouter
});

// server/features/alerts/alerts-router.ts
import { z as z38 } from "zod";
var alertsRouter = router({
  list: protectedProcedure.input(z38.object({ familyId: z38.string() })).query(async ({ ctx, input }) => {
    await assertFamilyAccess(ctx, input.familyId);
    const summary = await getProjectAlertSummary(input.familyId);
    const vermelhos = summary.redCertidoes.map((message, index2) => ({
      id: `red-${index2}`,
      message,
      action: "Renovar ou justificar em Documentos e Certid\xF5es"
    }));
    const amarelos = summary.blockers.filter((blocker) => !summary.redCertidoes.includes(blocker)).map((message, index2) => ({
      id: `yellow-${index2}`,
      message,
      action: "Verificar e resolver"
    }));
    return { vermelhos, amarelos };
  })
});

// server/routers.ts
var appRouter = router({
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
        lastSignedIn: ctx.user.lastSignedIn
      };
    }),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      if (ctx.sessionJti && ctx.user) {
        await revokeSessionByJti(ctx.sessionJti, "LOGOUT");
      }
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true };
    })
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
  setup: setupRouter
});

// server/_core/context.ts
async function createContext(opts) {
  let user = null;
  let sessionJti = null;
  try {
    const session = await authenticateRequest(opts.req);
    user = session.user;
    sessionJti = session.jti;
  } catch {
    user = null;
    sessionJti = null;
  }
  return {
    req: opts.req,
    res: opts.res,
    user,
    sessionJti
  };
}

// server/api.ts
assertProductionEnv();
var app = express();
app.set("trust proxy", 1);
registerSecurityMiddleware(app);
app.use(["/api/auth", "/auth"], express.json({ limit: "64kb" }));
app.use(["/api/trpc", "/trpc"], express.json({ limit: "8mb" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ limit: "1mb", extended: true }));
app.get(["/health", "/api/health"], (_req, res) => {
  res.json({ status: "ok", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
});
registerStorageProxy(app);
registerAuthRoutes(app);
var trpcMiddleware = createExpressMiddleware({
  router: appRouter,
  createContext
});
app.use("/trpc", serverTimingMiddleware("trpc"), trpcMiddleware);
app.use("/api/trpc", serverTimingMiddleware("trpc"), trpcMiddleware);
var api_default = app;
export {
  api_default as default
};
