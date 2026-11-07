# Auditoria STE-DEV — LWOS

## 1. Resumo Executivo de Conformidade

| Métrica | Situação Atual | Meta STE-DEV | Status |
| :--- | :--- | :--- | :--- |
| Componentes > 100 linhas (client) | 32 arquivos | 0 | **[VIOLAÇÃO]** |
| Arquivos > 100 linhas (server) | 35 arquivos | 0 | **[VIOLAÇÃO]** |
| Funções com Verbos Vagos (`handle*`, `process*`, `manage*`) | 4 ocorrências | 0 | **[VIOLAÇÃO]** |
| Uso de `any` explícito (produção) | 3 ocorrências | 0 | **[VIOLAÇÃO]** |
| Uso de `any` em testes | 7+ ocorrências | 0 | **[VIOLAÇÃO]** |
| Chamadas async sem `try/catch` (I/O) | Maioria dos repositories | 0 | **[VIOLAÇÃO]** |
| Complexidade Ciclomática > 10 (estimado) | 15+ arquivos | 0 | **[VIOLAÇÃO]** |
| Arquivos `*-utils.ts` / `*-helpers.ts` | 1 (`birthday-utils.ts`) | 0 | **[VIOLAÇÃO]** |
| Migrations com prefixo não-numérico | 1 (`20261009143825_...`) | 0 | **[VIOLAÇÃO]** |
| Separação DB-row vs DTO | Parcial (schema Drizzle apenas) | Estrita | **[VIOLAÇÃO]** |
| Estrutura de módulo obrigatória | Não aplicada consistentemente | Obrigatória | **[VIOLAÇÃO]** |

---

## 2. Inventário Detalhado de Violações

### [V-001] Componente excede 100 linhas — **Critério: Limite de Arquivo**
- **Arquivos (Client):**
  - `client/src/features/assets/AssetsPanel.tsx:439`
  - `client/src/features/companies/CompanyPanel.tsx:447`
  - `client/src/features/documents/DocumentPanel.tsx:545`
  - `client/src/features/families/FamilyWorkspacePage.tsx:346`
  - `client/src/features/families/common/UnifiedRequirementsMap.tsx:353`
  - `client/src/features/people/PeoplePanel.tsx:355`
  - `client/src/features/properties/PropertyOwnerForm.tsx:366`
  - `client/src/features/properties/PropertyRow.tsx:340`
  - `client/src/features/proposals/FinancialProposalPanel.tsx:351`
  - `client/src/features/certidoes/CertidaoPanel.tsx:338`
  - + 22 outros > 100 linhas
- **Arquivos (Server):**
  - `server/features/people/person-repository.ts:626`
  - `server/features/people/person-repository.test.ts:1023`
  - `server/features/families/family-repository.ts:378`
  - `server/features/companies/company-repository.ts:377`
  - `server/features/companies/company-router.ts:323`
  - `server/features/documents/document-requirements.ts:246`
  - `server/features/properties/property-repository.ts:300`
  - + 28 outros > 100 linhas
- **Causa Raiz:** Componentes e repositories concentram múltiplas responsabilidades (UI + lógica + estado + fetch).
- **Ação Corretiva:** Dividir cada arquivo > 100 linhas seguindo a estrutura obrigatória (Section 3 do SKILL):
  - Extrair hooks para `hooks/useModulo.ts`
  - Componentes UI puros para `common/`
  - Funções puras para `utils/`
  - Internals de I/O para `_internals/`

---

### [V-002] Verbos Vagos em Nomes de Funções — **Critério: Vocabulário STE**
- **Arquivo / Linha:**
  - `client/src/features/companies/CompanyAdministratorSelect.tsx:83` — `handleSelectChange`
  - `client/src/features/families/common/FamilyTable.tsx:35` — `handleCopy`
  - `client/src/features/documents/common/DocumentActions.tsx:190,202` — `handleDispense`
- **Causa Raiz:** Uso de prefixo `handle*` em vez de verbo canônico STE (`selecionarAdministrador`, `copiarLink`, `dispensarDocumento`).
- **Ação Corretiva:** Renomear para verbos canônicos: `selecionarAdministrador`, `copiarLinkProjeto`, `dispensarDocumento`.

---

### [V-003] Tipo `any` em Código de Produção — **Critério: Zero `any`**
- **Arquivo / Linha:**
  - `server/features/people/first-access-router.ts:28` — `db: any`
  - `server/features/leads/lead-repository.ts:24` — `ensureLeadsTable(db: any)`
  - `server/features/setup/itcmd-router.test.ts:14-16` — `as any` em contexto de teste
- **Causa Raiz:** Tipagem fraca em parâmetros de repository e mocks de teste.
- **Ação Corretiva:** 
  - Tipar `db` com `PostgresJsDatabase<Schema>` ou interface `Database`
  - Em testes, usar `vi.mocked` com tipos reais em vez de `as any`

---

### [V-004] Funções Assíncronas de I/O sem `try/catch` — **Critério: Tratamento de Erro Obrigatório**
- **Arquivos Afetados (amostra):**
  - `server/features/companies/company-details-repository.ts:63,104` — `getCompanyDetailsRecord`, `upsertCompanyDetailsRecord`
  - `server/features/companies/company-repository.ts:59,79,132,169,174,216,282,307` — 8 funções
  - `server/features/properties/property-repository.ts:75,105,127,173,182,192,225,279,294` — 9 funções
  - `server/features/people/person-repository.ts:194,342,455,537,547,552,580` — 7 funções
  - `server/features/documents/document-repository.ts:9,28,71,79,89,98,112` — 7 funções
  - `server/features/alerts/project-alerts-repository.ts:97,123,136` — 3 funções
- **Causa Raiz:** Ausência de blocos `try/catch` em operações de banco/API/arquivo. Erros borbulham sem contexto estruturado.
- **Ação Corretiva:** Envolver toda chamada assíncrona de I/O em `try/catch` e lançar erros tipados via `errors.ts` (ex.: `throw repositoryError("falha ao buscar empresa", cause)`).

---

### [V-005] Arquivo `*-utils.ts` Proibido — **Critério: Nomenclatura STE**
- **Arquivo:** `client/src/features/birthdays/birthday-utils.ts:97 linhas`
- **Causa Raiz:** Sufixo `-utils` banido pela metodologia.
- **Ação Corretiva:** Renomear para `birthday-formatters.ts` ou `birthday-calculations.ts` (verbos canônicos: `formatar*`, `calcular*`).

---

### [V-006] Migration com Prefixo Não-Numérico — **Critério: Migrations**
- **Arquivo:** `drizzle/20261009143825_fase2_schema_adjustments.sql`
- **Causa Raiz:** Prefixo timestamp em vez de numérico sequencial (`0020_...`).
- **Ação Corretiva:** Renomear para `0020_fase2_schema_adjustments.sql` (próximo número sequencial).

---

### [V-007] Separação DB-row vs DTO Ausente — **Critério: Tipagem Estrita**
- **Evidência:** `shared/types.ts` apenas re-exporta `drizzle/schema` (DB-row). Não existem DTOs de hook (`*DTO`) em `server/features/*/hooks/` ou `client/src/features/*/hooks/`.
- **Causa Raiz:** Camada de aplicação consome tipos de banco diretamente, acoplando UI ao schema.
- **Ação Corretiva:** Criar `types.ts` (DB-row) + `hooks/useModulo.ts` (retorna `ModuloDTO`) por feature. Ex.: `company-details.ts` → `company-details-dto.ts` + `useCompanyDetails.ts`.

---

### [V-008] Estrutura de Módulo Não Aplicada — **Critério: Arquitetura Obrigatória**
- **Evidência:** Features não seguem:
  ```
  modulo/
  ├── index.ts
  ├── types.ts
  ├── modulo-component.tsx
  ├── hooks/useModulo.ts
  ├── common/
  └── utils/formatModulo.ts
  ```
- **Exemplo:** `server/features/companies/` tem `company-router.ts`, `company-repository.ts`, `company-details-repository.ts` misturados na raiz sem `index.ts` barrel, sem `hooks/`, sem `utils/`.
- **Ação Corretiva:** Reestruturar cada feature seguindo o padrão obrigatório.

---

### [V-009] Complexidade Ciclomática Estimada > 10 — **Critério: Complexidade**
- **Arquivos Suspeitos (por tamanho + nesting):**
  - `server/features/people/person-repository.ts:626 linhas` — 15+ decision points
  - `server/features/companies/company-router.ts:323 linhas` — 12+ branches
  - `server/features/families/family-repository.ts:378 linhas` — 10+ branches
  - `client/src/features/properties/PropertyRow.tsx:340 linhas` — 10+ condicionais
  - `client/src/features/documents/DocumentPanel.tsx:545 linhas` — 15+ branches
- **Ação Corretiva:** Dividir funções grandes em unidades atômicas (< 15 linhas cada) com responsabilidade única.

---

### [V-010] `console.warn` sem Logger Estruturado — **Critério: Logs**
- **Arquivo:** `server/features/leads/lead-repository.ts:53`
- **Trecho:** `console.warn("[leads] ensureLeadsTable error:", err);`
- **Ação Corretiva:** Usar `logger.ts` com prefixos padronizados (ex.: `logger.warn("leads.ensureTable.failed", { error: err })`).

---

## 3. Matriz de Refatoração e Sequência de Execução

| Ordem | Etapa | Arquivos-Alvo | Ação |
| :--- | :--- | :--- | :--- |
| 1 | **Linha Base de Testes** | `server/features/**/*.test.ts`, `client/src/**/*.test.tsx` | Executar suite completa; documentar cobertura atual; garantir `clearAllMocks`/`resetMocks` |
| 2 | **Tipos e DTOs** | `shared/types.ts`, `server/features/*/types.ts`, `client/src/features/*/types.ts` | Criar `*DTO.ts` por feature; separar DB-row de DTO; exportar via `index.ts` |
| 3 | **Extração de Hooks / Internals** | `server/features/*/hooks/`, `server/features/*/_internals/`, `client/src/features/*/hooks/` | Mover orquestração para `useModulo.ts`; I/O para `_internals/*.ts` (upload, download, delete, health) |
| 4 | **Componentes de UI** | `client/src/features/*/*.tsx` | Dividir > 100 linhas em `common/SubComponente.tsx`; componente principal < 100 linhas |
| 5 | **Limpeza Semântica STE** | Todo o código | Renomear `handle*` → verbo canônico; remover `any`; adicionar `try/catch`; renomear `*-utils.ts`; fixar migration prefixo |

---

## Observações Finais

O código demonstra **organização por features** e **uso de tRPC/Zod/Drizzle** consistente, mas viola sistematicamente os limites rígidos do STE-DEV (tamanho de arquivo, vocabulário, tipagem, tratamento de erro, estrutura de módulo). A refatoração deve seguir a sequência acima — **não tente corrigir tudo de uma vez**. Comece pela **Linha Base de Testes** (etapa 1) para ter rede de segurança antes de mexer na estrutura.