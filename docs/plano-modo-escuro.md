# Plano — Modo escuro (LWOS)

> **Status:** planejado, não implementado. Nenhuma alteração de código foi feita.
> **Data:** 12/11/2026

## Decisões confirmadas

| # | Decisão | Resposta |
|---|---|---|
| 1 | Tema padrão | **`system`** (respeita `prefers-color-scheme`) |
| 2 | Escopo do toggle | **Somente no `AppShell` autenticado** (header desktop + MobileNavSheet) |
| 3 | `--primary` mais claro no dark | **Aprovado** (calibrar contraste AA) |

---

## 1. Diagnóstico (estado atual)

| Aspecto | Constatação |
|---|---|
| **Design system** | Tailwind v4 + shadcn, tokens centralizados em **`client/src/index.css`** (único CSS do app) |
| **Tokens semânticos** (`--background`, `--card`, `--border`…) | Mapeados via `@theme inline` → **os ~40 componentes em `components/ui/` já têm variantes `dark:` prontas** (35 referências `.dark` no CSS buildado) |
| **Tokens de marca** `--color-lucathi-*` / `--color-status-*` | Definidos em `@theme` (valores fixos) e usados **699 + 194 vezes fora de `ui/`** |
| **Fato-chave verificado no build** | `.bg-lucathi-canvas{background-color:var(--color-lucathi-canvas)}` → **basta sobrescrever as variáveis num bloco `.dark` do `index.css` para trocar 211 arquivos sem tocá-los** |
| **Dark mode está deliberadamente desabilitado** | 1) `ThemeContext.tsx`: `type Theme = "light"`, sempre faz `classList.remove("dark")`; 2) `App.tsx`: `switchable` comentado; 3) **guard `scripts/check-design-tokens.ts` reprova qualquer `dark:`/`.dark`/`switchable=true` fora de `components/ui/`** ("tema escuro desabilitado") |
| **Consumidores** | `useTheme()` ainda **não tem nenhum uso**; `next-themes` só é importado por `components/ui/sonner.tsx` (Toaster) |
| **Débito real de auditoria** | **115 `bg-white*`** (superfícies light-only) em ~35 arquivos, 45 `text-white` (quase todos sobre `bg-lucathi-deep` — **corretos, manter**), 2 `bg-black`, 2 `border-white`. Zero hex/`rgb()` fora de `ui/` ✅ |
| **CI** | `.github/workflows/ci.yml` roda `check`, `test:coverage`, `build` — **não roda `check:design`** |
| **Testes** | Ambiente `node` (sem jsdom), só `*.test.ts` — teste de UI não é viável; lógica pura é |

## 2. Princípios e design patterns respeitados

1. **Token-first (nunca `dark:` em features)** — é a própria regra do guard: páginas/features só usam tokens semânticos; o tema troca **só pela variável CSS**. Nenhuma lógica de tema em componentes de negócio.
2. **Classe `.dark` no `<html>`** — padrão shadcn/Tailwind v4; já é o que `components/ui/*` e `ui/chart.tsx` (`THEMES = { light: "", dark: ".dark" }`) esperam. Zero dependência nova (não migrar para `next-themes`).
3. **ThemeProvider próprio como fonte única** — a infra já existe; consolidar removendo o import de `next-themes` do `sonner.tsx`.
4. **Single source of truth dos tokens** — tudo em `index.css`, incluindo a paleta dark da marca.
5. **Persistência + anti-FOUC** — `localStorage` + script inline no `client/index.html` antes do bundle (padrão da indústria).
6. **`system` como estado padrão** — respeita `prefers-color-scheme` com listener `matchMedia`.

## 3. Arquitetura da solução

```
client/index.html        → script anti-FOUC (lê localStorage, aplica .dark antes do React)
client/src/index.css     → NOVO bloco .dark: tokens shadcn + lucathi-* + status-* + chart + shadows + color-scheme
client/src/contexts/ThemeContext.tsx → Theme = "light"|"dark"|"system"; persistência; toggle("dark"); useTheme() retorna { theme, resolvedTheme, setTheme, switchable }
client/src/App.tsx       → <ThemeProvider switchable defaultTheme="system">
AppShell / MobileNavSheet → botão toggle (Sun/Moon, lucide) usando <Button variant="outline" size="icon" aria-label>
ui/sonner.tsx            → Toaster consome useTheme() do app (remover next-themes)
scripts/check-design-tokens.ts → guard reescrito (ver §6)
```

**Fluxo:** `setTheme` → grava no storage → `document.documentElement.classList.toggle("dark", resolved === "dark")` → todas as ~890 ocorrências de tokens trocam sozinhas via cascade; os ~40 componentes `ui/` (que já têm `dark:`) acompanham.

**Escopo do toggle:** somente o `AppShell` (rotas autenticadas). Páginas públicas (`/portal/:token`, `/primeiro-acesso`, `/interesse`) não têm toggle — seguem o `localStorage`/`system`.

## 4. Fases de implementação

**Fase 0 — Baseline:** `pnpm check:design`, `pnpm check`, `pnpm build` verdes antes de começar.

**Fase 1 — Tokens dark em `index.css`** (o maior ganho, 1 arquivo):
- Bloco `.dark { … }` **unlayered, ao final do arquivo** (ganha do `@layer theme` do Tailwind por cascata, sem depender de especificidade): sobrescrever `--background/--foreground/--card/--popover/--secondary/--muted/--accent/--border/--input/--ring/--sidebar*/--chart-1..5/--shadow-*`, **`--color-lucathi-*`** e **`--color-status-*`** + `color-scheme: dark`.
- Paleta dark da marca (rascunho, **calibrar contraste AA 4.5:1**):

| token | light atual | dark proposto |
|---|---|---|
| `lucathi-canvas` / `--background` | `#fbfbf8` | `#0e1317` |
| `--card` / `--popover` | `#ffffff` | `#161c21` |
| `lucathi-mist` (`--muted/accent/secondary`) | `#f2f5f5` | `#1b2229` |
| `lucathi-line` (`--border/input`) | `#e4e6e4` | `#2b333a` |
| `lucathi-ink` (`--foreground`) | `#2a3036` | `#e6eaed` |
| `lucathi-gray` (`--muted-foreground`) | `#60666b` | `#9aa4ac` |
| `lucathi-navy` (texto de marca) | `#003663` | `#7eb3dd` |
| `lucathi-deep` (card "Ambiente confidencial") | `#00243e` | `#0a1a2a` (mantém `text-white` válido) |
| `--primary` | `#003663` | `#1f6ba6` (navy puro falha 3:1 vs fundo escuro) |
| `status-*` (4 pares bg/text/border) | pares claros | pares escuros, ex. success `#1b3320/#81c784/#2e5e3a` |
| `--chart-1..5` | azuis claros | escala azul clara sobre escuro |

**Fase 2 — Motor de tema:** reescrever `ThemeContext.tsx` (tipo 3 estados, storage `lucathi-theme`, resolver `system` via `matchMedia`, efeito de classe, valor do contexto completo), ligar `switchable` + `defaultTheme="system"` em `App.tsx`, script anti-FOUC em `client/index.html`. Teste unitário puro `contexts/theme.test.ts` (resolver + persistência, roda no env `node`).

**Fase 3 — Toggle:** botão de ícone no `header` do `AppShell.tsx` (ao lado de "Sair") e no rodapé do `MobileNavSheet.tsx`; `Toaster` passa a consumir o `useTheme()` do app.

**Fase 4 — Auditoria de superfícies** (maior esforço, ~35 arquivos): substituir **115 `bg-white*`** por tokens (`bg-card`/`bg-background`), priorizando `ClientFamilyDashboard` (12), `ClientFamilyPage` (8), `WorkspaceHeader` (10), `AuthGate` (7), `Home` (7), `ProcessTimeline` (5), `AppShell` (5). **`text-white` sobre `lucathi-deep` fica como está** (correto nos dois temas). Nenhum `dark:` será escrito aqui — é token puro.

**Fase 5 — Guard + CI:** reescrever `DARK_PATTERNS` em `check-design-tokens.ts`:
- permitir `dark:`/`.dark` **somente** em `components/ui/`, `index.css`, `ThemeContext` (hoje o skip é só ThemeContext e a regra 3 bloqueia tudo);
- cobrir `classList.toggle("dark"…)` (hoje só `add`/`remove` — brecha) e revisar `switchable=true` (deixa de ser violação);
- **nova regra:** proibir `bg-white|text-black|bg-black` fora de `ui/` e `index.css` (impede regressão da Fase 4);
- adicionar `pnpm check:design` ao `ci.yml` (hoje não roda).

**Fase 6 — Verificação:** `pnpm check` → `pnpm check:design` → `pnpm test` → `pnpm build` + revisão visual: light↔dark com reload sem flash, `system` + mudança de SO, gráficos (`ui/chart.tsx`), Sonner, portais públicos, sidebar "Ambiente confidencial", foco/anel de foco.

## 5. Critérios de aceite

- Toggle alterna claro/escuro **sem flash** no reload e persiste (localStorage).
- Tema padrão `system`, seguindo o SO até o usuário escolher explicitamente.
- **Zero ocorrências de `dark:` fora de `components/ui/`** (guard verde = design system respeitado).
- Todos os textos em AA (4.5:1) nos dois temas; gráficos e status legíveis.
- Nenhuma regressão no light mode (comparação visual baseline).

## 6. Riscos

1. **Fase 4** concentra o esforço (~115 pontos de revisão em 35 arquivos).
2. Contraste dos valores da paleta dark precisa de calibração AA antes de fechar (Fase 1).
3. `--primary` mais claro altera levemente a presença da marca em botões no dark (aceito, calibrar).
