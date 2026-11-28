# Spec: Onboarding Contextual por Perfil, Sistema de Feedback e Mensagens de Erros Amigáveis

## Contexto & Objetivo
- **Projeto**: `C:\apps\khroma`
- **Objetivo**:
  1. Implementar um sistema de **Onboarding guiado e contextual** para todos os perfis (`SUPORTE`, `GESTOR`, `COORDENADOR`, `INTEGRADOR`, `FUNCIONARIO`), suportando nativamente **operações solo** (etapas de cadastrar coordenadores ou funcionários técnicos são puramente opcionais, com dispensa em 1 clique sem travar a conclusão de 100%).
  2. Padronizar o **Sistema de Feedback Visual** da aplicação:
     - Toasts flutuantes não intrusivos para ações assíncronas (com auto-dismiss e acessibilidade `aria-live`).
     - Empty states ilustrativos e educativos com chamada para ação (CTA) em listagens vazias.
     - Proibição absoluta de alertas e confirmações nativas do navegador (`alert`, `confirm`, `prompt`, conforme STE-DEV R-29).
  3. Implementar um **Mecanismo Centralizado de Mensagens de Erro Amigáveis** (Error Translator Engine):
     - Tradução universal de violações de constraint (`P2002`, `P2003`), erros de permissão (`ForbiddenError`) e validações para linguagem humana, acessível e sem jargões técnicos.
     - Proteção contra vazamento de detalhes internos e estruturas de banco (STE-DEV R-35).
- **Standards Injetados**:
  - `tech-stack.md` (Next.js App Router, Prisma ORM, Tailwind CSS, TypeScript estrito, Vitest)
  - `architecture/clean-code.md` (STE-DEV R-03: Um arquivo, um papel)
  - `frontend/ui-components.md` (Tokens OKLCH, Dark/Light Mode nativo, WCAG AAA)
  - `api/response-format.md` (FormState padronizado com `ok`, `message`, `data`, `fieldErrors`)

---

## Requisitos & Critérios de Aceitação

- [ ] **CA-01 (Onboarding por Papel)**: Cada perfil recebe um checklist adaptado à sua responsabilidade:
  - `SUPORTE`: Catálogo, Licenças, Roteamento DDD, Gestores.
  - `GESTOR`: Termos, Rotas DDD, Integradores locais, Equipe interna (Opcional).
  - `COORDENADOR`: Visão geral de leads e integradores.
  - `INTEGRADOR`: Termo de Adesão, Configuração de Cobrança, 1º Consumidor Final, 1º Ativo/GPS, Equipe técnica (Opcional).
  - `FUNCIONARIO`: Permissão de GPS, Consulta de Ativos de Campo.
- [ ] **CA-02 (Suporte à Operação Solo)**: Etapas de equipe (cadastrar coordenador/funcionário) possuem a opção *"Operação individual / Não possuo equipe"*, que conclui a etapa imediatamente e permite que o usuário solo atinja 100% de conclusão.
- [ ] **CA-03 (Banner Não-Bloqueante)**: O onboarding é renderizado como um banner retrátil no topo do painel. O usuário pode fechar (`dismiss`) ou reabrir quando quiser, sem nunca impedir o fluxo de trabalho diário.
- [ ] **CA-04 (Persistência no Banco)**: O status do onboarding (etapas concluídas, etapa atual e dispensa) é salvo no banco de dados (`User`), garantindo sincronização entre dispositivos.
- [ ] **CA-05 (Toast Context Reutilizável)**: Provedor global de Toasts (`ToastProvider`) para disparar feedbacks de sucesso, erro, aviso e informação em qualquer Server Action ou Client Component.
- [ ] **CA-06 (Empty States Humanizados)**: Listagens vazias exibem componente semântico com título claro, texto de apoio acolhedor e botão de ação direta.
- [ ] **CA-07 (Tradutor de Erros R-35)**: Toda Server Action e API passa os erros por um tradutor centralizado (`translateErrorMessage`), blindando logs do Prisma e entregando mensagens compreensíveis.

---

## Plano de Implementação (The Elephant)

```mermaid
flowchart TD
    subgraph F1["Fatia 1: Banco & Motor de Tradução de Erros"]
        DB[Schema Prisma: Campos de Onboarding no User]
        ERR[error-translator.ts: Dicionário e Tradutor R-35]
        FS[Ajuste em failureFormState: Conectar Tradutor]
    end

    subgraph F2["Fatia 2: Sistema de Feedback & Design System"]
        TP[toast-provider.tsx: Contexto e Container de Toasts]
        TH[use-toast.ts: Hook para Disparo de Notificações]
        ES[empty-state.tsx: Componente Reutilizável de Lista Vazia]
    end

    subgraph F3["Fatia 3: Módulo de Onboarding (Backend & Regras)"]
        OR[onboarding-rules.ts: Regras de Etapas e Operação Solo]
        OS[onboarding-service.ts: Persistência no Banco]
        OA[onboarding-actions.ts: Server Actions Tipadas]
    end

    subgraph F4["Fatia 4: Interface do Onboarding (UI)"]
        OB[onboarding-banner.tsx: Container Retrátil no Topo]
        OSI[onboarding-step-item.tsx: Linha de Etapa com Ação Solo]
        RC[role-checklists.ts: Matriz Estática de Conteúdo]
    end

    F1 --> F2 --> F3 --> F4
```

---

### Fatia 1: Persistência & Motor de Tradução de Erros

1. **Schema Prisma (`prisma/schema.prisma`)**:
   - Adicionar ao modelo `User`:
     ```prisma
     onboardedAt            DateTime? @map("onboarded_at") @db.Timestamptz(3)
     onboardingDismissedAt   DateTime? @map("onboarding_dismissed_at") @db.Timestamptz(3)
     onboardingCompletedSteps String[] @default([]) @map("onboarding_completed_steps")
     ```
   - Gerar migração SQL e aplicar via `prisma migrate deploy`.

2. **Tradutor de Erros (`src/lib/error-translator.ts`)**:
   - Mapear códigos `P2002` (CNPJ/E-mail duplicado), `P2003` (Chave estrangeira), `ForbiddenError`, `NotFoundError`, falhas de rede e validação Zod para mensagens em português claro e acolhedor.
   - Atualizar [form-state.ts](file:///c:/apps/khroma/src/lib/form-state.ts) para usar o tradutor em `failureFormState`.

---

### Fatia 2: Sistema de Feedback Visual (Toasts & Empty States)

1. **Toast Provider & Hook (`src/design-system/feedback/`)**:
   - `toast-context.tsx`: Estado leve de notificações ativas (máximo 3 visíveis simultaneamente).
   - `toast-container.tsx`: Posicionamento flutuante no canto inferior direito, com suporte nativo a Dark Mode e animação de fade.
   - `empty-state.tsx`: Componente padronizado com ícone, título, texto de suporte e botão de ação para telas sem registros.

---

### Fatia 3: Lógica de Domínio & Serviços de Onboarding

1. **Regras de Domínio (`src/modules/onboarding/domain/onboarding-rules.ts`)**:
   - Funções puras: `calculateProgress`, `canCompleteStep`, `isSoloOperationStep`.
   - Limite R-03: 60 linhas.

2. **Serviço Backend (`src/modules/onboarding/server/onboarding-service.ts`)**:
   - `getOnboardingState(session)`: Retorna progresso, etapas concluídas e se está visível.
   - `completeOnboardingStep(session, stepId, isSoloDismiss)`: Registra avanço ou dispensa da etapa de equipe.
   - `dismissOnboarding(session)`: Oculta o banner sem perder o histórico.
   - Limite R-03: 150 linhas.

3. **Server Actions (`src/app/painel/actions/onboarding-actions.ts`)**:
   - Ações tipadas para avançar etapa, registrar modo solo ou fechar o banner.
   - Limite R-03: 80 linhas.

---

### Fatia 4: Componentes de Interface do Onboarding

1. **Checklists por Perfil (`src/app/painel/components/onboarding/role-checklists.ts`)**:
   - Configuração declarativa dos passos de cada um dos 5 perfis, indicando título, descrição, link da ação, e se é etapa solo-dispensável.

2. **Banner de Onboarding (`src/app/painel/components/onboarding/onboarding-banner.tsx`)**:
   - Inserido no topo das páginas principais do painel.
   - Exibe barra de progresso percentual, contador de etapas (ex: `3 de 4 concluídas`) e botão de minimizar/dispensar.

3. **Item do Checklist (`src/app/painel/components/onboarding/onboarding-step-item.tsx`)**:
   - Ícone de status (Pendente / Concluído).
   - Botão de ação direta (ex: `Ir para Catálogo` ou `Cadastrar 1º Cliente`).
   - Botão secundário de dispensa para etapas de equipe: `"Operação individual (Sem equipe)"`.

---

## Tabela de Limites de Arquivo (STE-DEV R-03)

| Arquivo Planejado | Papel Arquitetural | Limite Máximo | Estimativa Real |
| :--- | :--- | :---: | :---: |
| `src/lib/error-translator.ts` | Utilitário de Tradução | 100 | ~75 linhas |
| `src/design-system/feedback/toast-context.tsx` | Contexto / Hook React | 100 | ~70 linhas |
| `src/design-system/feedback/toast-container.tsx` | Componente Apresentacional | 100 | ~65 linhas |
| `src/design-system/feedback/empty-state.tsx` | Componente Apresentacional | 80 | ~45 linhas |
| `src/modules/onboarding/domain/onboarding-rules.ts` | Regras de Domínio | 60 | ~40 linhas |
| `src/modules/onboarding/domain/onboarding-rules.test.ts` | Teste Unitário | 120 | ~80 linhas |
| `src/modules/onboarding/server/onboarding-service.ts` | Repositório / Service | 150 | ~110 linhas |
| `src/app/painel/actions/onboarding-actions.ts` | Server Action | 80 | ~55 linhas |
| `src/app/painel/components/onboarding/role-checklists.ts` | Matriz Declarativa | 100 | ~70 linhas |
| `src/app/painel/components/onboarding/onboarding-banner.tsx` | Componente de UI | 100 | ~85 linhas |
| `src/app/painel/components/onboarding/onboarding-step-item.tsx` | Componente de UI | 100 | ~75 linhas |

---

## Auditoria de Risco & Pontos Cegos (The Goldfish)

- **Premissas Não Confirmadas**:
  - *O onboarding impede o uso do sistema?* **Não**. É 100% não bloqueante (banner educativo no topo). O usuário pode navegar, emitir faturas ou ativar equipamentos a qualquer momento.
  - *Como usuários antigos são tratados?* Usuários que já possuem histórico ativo de login não recebem banner de primeiro acesso intrusivo.
- **Risco de Regressão em Código Existente**:
  - **Baixo**. A adição das colunas no `User` usa valores default seguros (`null` e array vazio `[]`).
  - Nenhuma rota existente é alterada ou removida.
- **Conformidade de Padrões (`standards`)**:
  - WCAG AAA em modo escuro/claro respeitado via tokens OKLCH.
  - STE-DEV R-03: Todos os 11 arquivos dimensionados abaixo dos tetos estritos.
  - Sem uso de `any`, diálogos nativos ou bibliotecas externas pesadas de tour.
- **Veredito do Goldfish**: **APROVADO PARA EXECUÇÃO (PASS)**.
