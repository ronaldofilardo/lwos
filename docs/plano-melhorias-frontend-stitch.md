# Plano de Implementação: Melhorias de Frontend e Alinhamento com Design System Stitch

**Data de Elaboração:** 07/11/2026  
**Status:** Pronto para Aprovação / Execução  
**Metodologia:** STE-DEV (ASD-STE100) — Módulos estritamente determinísticos (< 100 linhas por arquivo), tipagem estrita TypeScript, sem regressão de testes.  
**Inspiração & Diretrizes:** MCP Stitch — Design System *Clinical Serenity* (elegância institucional, ergonomia tátil, densidade informativa equilibrada e alta legibilidade).

---

## 1. Visão Geral e Objetivos

Este plano detalha o roteiro técnico para sanar inconsistências identificadas na auditoria de interface do **Lucathi Wealth OS (LWOS)**, com foco em:
1. **Resolução de falhas críticas de usabilidade e responsividade** (menu mobile sem ação, rotas quebradas e bloqueios de permissão).
2. **Reestruturação ergonômica da Área de Trabalho do Projeto** (`FamilyWorkspacePage`), eliminando a quebra assimétrica de abas e a compressão de tabelas financeiras densas.
3. **Harmonização do Design System** com os padrões Stitch (elevação sutil, escala geométrica uniforme de raios de borda, alinhamento numérico `tabular-nums` e alvos de toque acessíveis de 44px).
4. **Adequação estrita à Metodologia STE-DEV**, fatiando componentes acima de 100 linhas.

---

## 2. Fases de Execução

### Fase 1 — Navegação Global, Menu Mobile e Governança de Rotas

#### Objetivos
- Tornar o menu mobile plenamente funcional em telas `< 1024px` usando um `Sheet` lateral acessível.
- Adicionar retorno visual imediato da rota ativa na sidebar desktop e drawer mobile.
- Liberar o acesso ao módulo **Setup** para o papel **SOCIO** (além de ADMIN).
- Eliminar o link quebrado `/relatorios` (404) e organizar placeholders.

#### Ações Técnicas
1. **Criar Componente `MobileNavSheet.tsx` (`< 80 linhas`)**:
   - Arquivo: `client/src/components/lucathi/MobileNavSheet.tsx`
   - Implementar gaveta com `@/components/ui/sheet` disparada pelo botão hambúrguer.
   - Listar navegação com indicação visual da página ativa e botão de encerramento seguro de sessão.
2. **Atualizar `AppShell.tsx` (`< 95 linhas`)**:
   - Integrar o estado de abertura da gaveta mobile ao botão `<Menu />`.
   - Adicionar verificação de rota ativa (`location === item.path`) com classes de destaque: `bg-lucathi-mist font-semibold text-lucathi-navy` e `aria-current="page"`.
   - Atualizar a visibilidade do botão **Setup**: exibir para `user?.role === "ADMIN" || user?.role === "SOCIO"`.
3. **Ajustar Permissões em `App.tsx` (`< 85 linhas`)**:
   - Atualizar a rota `/setup` para permitir `SOCIO` e `ADMIN`: `<RoleGate allow={["ADMIN", "SOCIO"]}><AppShell><SetupPage /></AppShell></RoleGate>`.
   - Adicionar rota de contingência ou placeholder contextual para `/relatorios`.
4. **Testes Unitários**:
   - Criar `client/src/components/lucathi/MobileNavSheet.test.ts` e `AppShellNav.test.ts`.

---

### Fase 2 — Arquitetura de Abas e Layout da Área de Trabalho (`FamilyWorkspacePage`)

#### Objetivos
- Eliminar a quebra desordenada em múltiplas linhas das 7 abas do projeto familiar.
- Substituir o grid compressivo de 2 colunas da aba *Patrimônio*, permitindo leitura confortável de tabelas densas (como `PropertyPanel` com mais de 10 colunas).
- Fatiar o arquivo monólito `FamilyWorkspacePage.tsx` (atualmente com 346 linhas) em submódulos `< 100 linhas`.

#### Ações Técnicas
1. **Criar Subcomponentes Modulares da Página de Família**:
   - `client/src/features/families/workspace/WorkspaceHeader.tsx` (`< 80 linhas`): cabeçalho executivo escuro com objetivos e status.
   - `client/src/features/families/workspace/WorkspaceTabsNav.tsx` (`< 75 linhas`): barra de abas com rolagem horizontal fluida (`overflow-x-auto no-scrollbar whitespace-nowrap`), estilo *segmented pills* com indicador ativo e alvos de toque adequados.
   - `client/src/features/families/workspace/ConcludeProjectModal.tsx` (`< 85 linhas`): modal de confirmação de conclusão com blockers e justificativa.
2. **Redesenhar o Layout da Aba Patrimônio**:
   - Criar `client/src/features/families/workspace/PatrimonyTabContent.tsx` (`< 85 linhas`).
   - Em vez de espremer `PropertyPanel` e `CompanyPanel` lado a lado em `grid-cols-2`, adotar sub-segmentos ou blocos empilhados com largura completa (`w-full`), permitindo que a ficha de imóveis e valuation exibam todas as colunas sem rolagem forçada.
3. **Refatorar `FamilyWorkspacePage.tsx` (`< 80 linhas`)**:
   - Reduzir o componente principal para apenas orquestrar os dados do tRPC e compor os submódulos acima.
4. **Testes Unitários**:
   - Criar `WorkspaceTabsNav.test.ts` e `PatrimonyTabContent.test.ts`.

---

### Fase 3 — Padronização Visual Stitch (*Clinical Serenity*) e Acessibilidade

#### Objetivos
- Unificar a escala de raios de borda e sombras da aplicação.
- Garantir alinhamento numérico tabular (`tabular-nums`) em todos os componentes financeiros.
- Criar padrão institucional de *Empty State* (Estados Vazios) para listas sem registros.
- Elevar os alvos de clique essenciais para `44px` (padrão ergonômico Stitch).

#### Ações Técnicas
1. **Ajustes de Tokens em `client/src/index.css`**:
   - Uniformizar as sombras da aplicação com as do Stitch (`shadow-subtle` e `shadow-card`).
   - Normalizar classes de raios de borda: substituir instâncias arbitrárias (como `rounded-[28px]`) por `rounded-2xl` (24px) e `rounded-xl` (16px).
2. **Aplicar `tabular-nums` Consistente**:
   - Componentes a ajustar: `PatrimonySummary.tsx`, `MemberWealthTable.tsx`, `AssetsPanel.tsx`, `StakeholderValues.tsx`.
3. **Criar Componente `InstitutionalEmptyState.tsx` (`< 60 linhas`)**:
   - Arquivo: `client/src/components/lucathi/InstitutionalEmptyState.tsx`.
   - Estrutura: Ícone suave em container pastel + título claro + texto de orientação + botão de ação opcional.
   - Aplicar nas listas de imóveis vazias, sociedades vazias e outros ativos vazios.
4. **Testes Unitários**:
   - Criar `InstitutionalEmptyState.test.ts`.

---

### Fase 4 — Modularização STE-DEV de Componentes Críticos

#### Objetivos
- Fatiar componentes que excedem o teto de 100 linhas da metodologia preventiva STE-DEV, garantindo código inequívoco e facilidade de manutenção.

#### Ações Técnicas
1. **Fatiar `ItcmdPanel.tsx` (107 linhas -> < 70 linhas)**:
   - Extrair `client/src/features/setup/hooks/useItcmdPolicySync.ts` (`< 50 linhas`) com a lógica de `useQuery` e `useMutation`.
   - Extrair `client/src/features/setup/ItcmdHeaderActions.tsx` (`< 45 linhas`) com o título e botão de salvar.
   - Reduzir `ItcmdPanel.tsx` para ~60 linhas.
2. **Fatiar Modais de Configuração de Faixas**:
   - `UfBracketTable.tsx` (atualmente 102 linhas) -> extrair `UfIndexedUnitHeader.tsx` (< 40 linhas).
   - `UfBracketFormModal.tsx` (atualmente 106 linhas) -> isolar campos de cálculo no hook do formulário.

---

### Fase 5 — Validação, Verificação e Garantia de Qualidade

#### Objetivos
- Assegurar 100% de integridade funcional, ausência de regressões e compilação limpa.

#### Checklist de Validação
- [ ] `pnpm check` (zero erros de tipagem TypeScript).
- [ ] `npx vitest run` (100% dos testes aprovados, mantendo os 774 testes existentes e somando os novos testes unitários).
- [ ] `pnpm build` (compilação limpa dos bundles Vite e esbuild para produção).
- [ ] Varredura final de linhas (`Count -le 100` em todos os novos arquivos).

---

## 3. Matriz de Arquivos do Plano

| Arquivo | Ação | Linhas Estimadas | Responsabilidade |
|---|---|---|---|
| `client/src/components/lucathi/MobileNavSheet.tsx` | Criar | ~65 | Menu gaveta responsivo para telas móveis |
| `client/src/components/lucathi/MobileNavSheet.test.ts` | Criar | ~45 | Testes unitários do menu mobile |
| `client/src/components/lucathi/AppShell.tsx` | Modificar | ~85 | Integração do trigger mobile e rota ativa |
| `client/src/components/lucathi/navigation.ts` | Modificar | ~25 | Normalização de itens e rotas |
| `client/src/App.tsx` | Modificar | ~80 | Atualização de permissões de `/setup` |
| `client/src/features/families/workspace/WorkspaceHeader.tsx` | Criar | ~75 | Cabeçalho do projeto familiar |
| `client/src/features/families/workspace/WorkspaceTabsNav.tsx` | Criar | ~70 | Navegação horizontal deslizante por abas |
| `client/src/features/families/workspace/ConcludeProjectModal.tsx` | Criar | ~80 | Modal de encerramento do caso |
| `client/src/features/families/workspace/PatrimonyTabContent.tsx` | Criar | ~80 | Grid amplo e não compressivo para imóveis |
| `client/src/features/families/FamilyWorkspacePage.tsx` | Modificar | ~75 | Shell simplificado que orquestra submódulos |
| `client/src/components/lucathi/InstitutionalEmptyState.tsx` | Criar | ~55 | Estado vazio amigável padrão Stitch |
| `client/src/features/setup/hooks/useItcmdPolicySync.ts` | Criar | ~50 | Hook de sincronização de políticas de ITCMD |
| `client/src/features/setup/ItcmdPanel.tsx` | Modificar | ~65 | Painel modular de setup de ITCMD |

---

## 4. Ordem Recomendada de Implementação

1. **Sprint 1 (Fase 1):** Menu Mobile + Rota Ativa + Liberação de Setup para Sócio.
2. **Sprint 2 (Fase 2):** Fatiamento e Navegação Deslizante de Abas no `FamilyWorkspacePage`.
3. **Sprint 3 (Fase 3 & 4):** Ajustes de tokens Stitch, `tabular-nums` e redução do `ItcmdPanel`.
4. **Sprint 4 (Fase 5):** Bateria de testes automatizados e compilação de produção.

