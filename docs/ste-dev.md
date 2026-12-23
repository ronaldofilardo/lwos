# LWOS — Blueprint STE-DEV (Hay)

- **Projeto:** Lucathi Wealth OS (`c:\apps\LWOS`)
- **Metodologia:** STE-DEV v3.4.1 + Elephant-Goldfish Model (EGM)
- **Stack:** Express · tRPC v11 · React 19 · Drizzle ORM · PostgreSQL · Vercel

## 6 Pilares

| Pilar | Estado / Contrato |
| :--- | :--- |
| **RBAC** | Matriz única em `shared/domain/permissions.ts`; `requirePermission` no server. |
| **RLS / Posse** | Isolamento por família via `assertFamilyAccess` (matriz R-39 pendente na Fatia 3). |
| **APIs** | tRPC v11 + Zod + middleware `RateLimitError` → `TOO_MANY_REQUESTS` (429). |
| **Banco** | PostgreSQL + Drizzle ORM; migrations versionadas em `drizzle/` (expand/contract). |
| **Back** | Express + sessões ativas em `sessions` (fail-closed) + `trust proxy` na Vercel. |
| **Front** | React 19 + Tailwind + tokens semânticos (`pnpm check:design`). |

## Política de Gates (Ratchet)

- **Ativo agora (Fatia 0–3):** `pnpm check`, `pnpm test`, `pnpm lint:changed` (ESLint STE-DEV v3.4.1 apenas nos arquivos criados/alterados) e `pnpm build` (inclui `tsc --noEmit`).
- **Previsto na Fatia 4:** promoção de `pnpm lint` para gate global após refatoração de monólitos legados.
- **Exceções R-03 aprovadas:** apenas `drizzle/schema.ts` (schema declarativo Drizzle sem lógica).

## Comandos Canônicos

- `pnpm check` — typecheck TypeScript (`tsc --noEmit`)
- `pnpm lint:changed` — ESLint STE-DEV v3.4.1 em modo ratchet
- `pnpm test` — suíte Vitest
- `pnpm build` — typecheck + bundle Vite/esbuild
- `pnpm migrations:fresh` — validação de migrations do zero (exige `DATABASE_URL`)

## Auditoria de Vulnerabilidades

- script_audit: pnpm audit
- skill_security_audit: C:\Users\ronal\.gemini\config\skills\security-audit\SKILL.md
