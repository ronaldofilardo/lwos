# Auditoria STE-DEV — LWOS (Histórico Atualizado)

> **Status:** este documento resume o estado **pós-remidiação das Fatias 0–4** (substituindo as métricas antigas do snapshot inicial). Consulte `pnpm check`, `pnpm lint` e `pnpm test` como fonte viva de verdade.

## 1. Resumo de Conformidade Pós-Remediação

| Métrica | Antes (Auditoria inicial) | Estado Atual (Fatia 4) | Status |
| :--- | :--- | :--- | :--- |
| `tsc --noEmit` (`pnpm check`) | 14 erros | **0 erros** (também no `pnpm build`) | **[CONFORME]** |
| `vitest` (`pnpm test`) | 8 falhas | **0 falhas** | **[CONFORME]** |
| ESLint STE-DEV v3.4.1 | inexistente | **Ativo globalmente** (`client/src/components/ui/**` ignorado) | **[CONFORME]** |
| `@ts-nocheck` | 6 arquivos | **0** | **[CONFORME]** |
| Sessões & revogação | fail-open / buggy delete | Tabela `sessions` ativa + verificação **fail-closed** | **[CONFORME]** |
| `auth.me` | expunha `passwordHash` | Projeção explícita sem hash | **[CONFORME]** |
| Foreign Keys | 0 | 18 FKs `NOT VALID` (`0024`) + scripts de auditoria/validação | **[CONFORME]** |
| Exceções de lint | — | Apenas 1 aprovada (`drizzle/schema.ts` linha 1) | **[CONFORME]** |

## 2. Fatias Executadas (Metodologia EGM)

- **Fatia 0:** baseline verde (`tsc`, `vitest`), ESLint STE-DEV v3.4.1 em ratchet, remoção de 23 arquivos mortos (V-016).
- **Fatia 1:** cadeia de migrações reparada (`0012`–`0023`), revogação fail-closed (`sessions`), `auth.me` seguro, `trust proxy`, remoção de todos `@ts-nocheck`.
- **Fatia 2:** perda silenciosa de dados corrigida (V-004/V-014), cálculo patrimonial e ITCMD unificados (V-005), erros tRPC tipados (V-006), fluxo seguro de propostas (V-007).
- **Fatia 3A/3B:** FKs expand/contract (`0024`), 4 cascatas em transação, advisory locks financeiros (V-010), `first-access` atômico, IDOR guards R-39, RBAC unificado na UI, races React e estados `isLoading`/`isError`.
- **Fatia 4A–4D:** datas `formatDateOnlyBR`/`formatTimestampDateBR` (V-023), moeda `round2`/`formatBRL`/`parseNumeroPtBR` (V-024), remoção de código morto e `console.log`, docs atualizados (V-036), limpeza de monólitos/testes R-15 e promoção do ESLint para gate global no CI.

## 3. Lembretes Operacionais

- Em staging/produção, após aplicar `drizzle/0024_foreign_keys_not_valid.sql`, rodar `pnpm exec tsx scripts/audit-fk-orphans.ts` antes de `scripts/validate-fks.sql`.
- Primitivos gerados em `client/src/components/ui/**` são excluídos do gate ESLint por decisão registrada do projeto.
