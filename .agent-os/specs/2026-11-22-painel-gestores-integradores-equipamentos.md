# Spec: Refatoração do Painel de Gestores, Embarque de Integradores e Rastreabilidade de Equipamentos/Serviços

## Contexto & Objetivo
- **Projeto**: `C:\apps\khroma`
- **Objetivo**:
  1. Centralizar em `/painel/gestores` a visualização e gestão de Integradores embarcados dentro do card/seção de cada Gestor (Master), permitindo ao `SUPORTE` navegar na hierarquia completa em um único lugar.
  2. Remover o item "Integradores da Rede" da seção 'HIERARQUIA COMERCIAL' no menu lateral do `SUPORTE` (mantendo a rota e visualização necessárias para o papel `GESTOR` e integradores sem interrupção).
  3. Criar a seção administrativa "Integradores Sem Gestor / Aguardando Atribuição" no rodapé de `/painel/gestores`, assegurando categoricamente que a ausência de Gestor **NÃO bloqueia nem restringe** a operação do Integrador (contas, equipamentos, faturamento e leads continuam 100% operacionais).
  4. Estruturar a listagem drilldown de Produtos, Serviços e respectivos Equipamentos por Integrador e por Gestor, preparando o modelo e a UI para a captura futura de geolocalização exata no local de instalação (GPS compartilhado pelo integrador) e exibição do ciclo de vida completo com datas (`enabledAt`, `disabledAt`) e status (`LIGADO` / `DESLIGADO`).
- **Standards Injetados**:
  - `tech-stack.md` (Next.js App Router, Prisma ORM, Tailwind CSS, TypeScript estrito, Vitest)
  - `architecture/clean-code.md` (STE-DEV R-03: Um arquivo, um papel)
  - `database/prisma-database.md` (Tenant Transaction, RLS, audit trail append-only)
  - `frontend/ui-components.md` (Design System Khroma, feedback visual, estados de carregamento)
  - `api/response-format.md` (FormState padronizado com `ok`, `message`, `data`, `errors`)

---

## Requisitos & Critérios de Aceitação

- [ ] **CA-01 (Embarque no Gestor)**: Cada `ManagerCard` em `/painel/gestores` possui uma área retrátil/expansível ou aba que lista todos os integradores diretamente vinculados ao gestor (`managerId === manager.id`), exibindo Razão Social, CNPJ mascarado, Titular, Status, Modalidade de Cobrança e atalho de gestão.
- [ ] **CA-02 (Ações Rápidas no Gestor)**: Possibilidade de vincular um integrador existente ou cadastrar um novo integrador diretamente no contexto daquele Gestor.
- [ ] **CA-03 (Limpeza do Menu Lateral)**: No `Sidebar` do perfil `SUPORTE`, a seção `HIERARQUIA COMERCIAL` não exibe mais "Integradores da Rede". Mantém "Gestores (Masters)" e "Carteiras em Custódia". O menu lateral do perfil `GESTOR` permanece intacto com "Meus Integradores".
- [ ] **CA-04 (Integradores Sem Gestor Sem Bloqueio)**: Seção de rodapé em `/painel/gestores` intitulada *"Integradores Sem Gestor / Aguardando Atribuição"* lista integradores com `managerId === null`. Essa condição é puramente organizacional e **não impede nem limita** o integrador de cadastrar clientes, ativar equipamentos, emitir cobranças ou operar no sistema.
- [ ] **CA-05 (Rastreabilidade de Equipamentos e Serviços)**: Possibilidade de consultar (via modal ou painel lateral sob demanda) todos os produtos, serviços e equipamentos de cada integrador por gestor.
- [ ] **CA-06 (Status e Datas do Equipamento)**: A listagem de equipamentos detalha o número de série, produto, serviços acoplados, consumidor final vinculado, status (`LIGADO` / `DESLIGADO`), data de ativação (`enabledAt`) e data de desativação (`disabledAt`).
- [ ] **CA-07 (Prontidão para Geolocalização / GPS)**: O modelo de dados e a interface contemplam campos para localização física (`latitude`, `longitude`, `accuracyMeters`, `installedAt`, `installedBy`, `addressSnapshot`), preparados para receber as coordenadas quando o integrador acionar o compartilhamento de GPS na instalação.
- [ ] **CA-08 (Auditoria & Segurança)**: Todas as visualizações respeitam o RBAC no servidor (`SUPORTE` oversight global; `GESTOR` restrito à sua carteira). Toda ação de atribuição ou alteração gera log em `AuditLog`.

---

## Plano de Implementação (The Elephant)

### 1. Modificação no Schema / Estado / Tipos
- **Arquivo**: `prisma/schema.prisma`
  - *Papel*: Evolução declarativa do schema do banco de dados (exceção R-03 declarativa).
  - *Ajuste planejado*:
    - Adicionar em `ContractItem` (ou novo modelo relacionado `InstallationLocation`):
      - `latitude`: `Decimal(10, 8)?`
      - `longitude`: `Decimal(11, 8)?`
      - `accuracyMeters`: `Float?`
      - `installedAt`: `DateTime?`
      - `installedBy`: `String?`
      - `installationNotes`: `String?`
- **Arquivo**: `src/modules/hierarchy/types.ts`
  - *Papel*: Tipagem compartilhada de Gestores, Integradores embarcados e contadores de ativos.
  - *Limite R-03*: 100 linhas.

### 2. Implementação da API / Lógica de Negócio (Server Services & Actions)
- **Arquivo**: `src/modules/hierarchy/server/hierarchy-service.ts`
  - *Papel*: Ajustar `listHierarchy` para estruturar adequadamente o retorno hierárquico (Gestores com seus integradores + lista de integradores não atribuídos).
  - *Limite R-03*: 150 linhas por repositório/serviço (refatorar funções auxiliares caso exceda).
- **Arquivo**: `src/modules/hierarchy/server/manager-assets-service.ts` (NOVO)
  - *Papel*: Serviço dedicado para consultar os equipamentos, serviços e status de um integrador específico sob demanda (Lazy Loading).
  - *Limite R-03*: 150 linhas.
- **Arquivo**: `src/app/painel/actions/manager-asset-actions.ts` (NOVO)
  - *Papel*: Server Action tipada para carregar equipamentos e serviços ao abrir o modal/drawer de detalhes.
  - *Limite R-03*: 80 linhas.

### 3. Interface / Componentes de UI (Design System Khroma)
- **Arquivo**: `src/app/painel/components/sidebar.tsx`
  - *Papel*: Menu lateral de navegação. Remover "Integradores da Rede" da role `SUPORTE`.
  - *Limite R-03*: 100 linhas (seção dividida em subcomponente de navegação se necessário).
- **Arquivo**: `src/app/painel/gestores/page.tsx`
  - *Papel*: Server Component da página de Gestores (passa gestores e `unassignedIntegrators` para a seção).
  - *Limite R-03*: 100 linhas.
- **Arquivo**: `src/app/painel/gestores/components/manager-card.tsx`
  - *Papel*: Card do Gestor com contador e acionador de expansão de integradores.
  - *Limite R-03*: 100 linhas.
- **Arquivo**: `src/app/painel/gestores/components/manager-integrators-list.tsx` (NOVO)
  - *Papel*: Lista colapsável dos integradores pertencentes a um gestor específico.
  - *Limite R-03*: 100 linhas.
- **Arquivo**: `src/app/painel/gestores/components/manager-integrator-row.tsx` (NOVO)
  - *Papel*: Linha de integrador individual com status, dados e botão "Ver Equipamentos".
  - *Limite R-03*: 100 linhas.
- **Arquivo**: `src/app/painel/gestores/components/unassigned-integrators-section.tsx` (NOVO)
  - *Papel*: Seção de rodapé destacando integradores sem gestor, com mensagem informativa garantindo que operam normalmente.
  - *Limite R-03*: 100 linhas.
- **Arquivo**: `src/app/painel/gestores/components/integrator-assets-modal.tsx` (NOVO)
  - *Papel*: Modal/Drawer drilldown exibindo a lista de produtos, serviços e equipamentos do integrador com datas, status e indicador GPS.
  - *Limite R-03*: 100 linhas.
- **Arquivo**: `src/app/painel/gestores/components/asset-status-badge.tsx` (NOVO)
  - *Papel*: Componente apresentacional de status do equipamento (`LIGADO`/`DESLIGADO`) com datas formatadas.
  - *Limite R-03*: 60 linhas.

### 4. Validação & Testes com RTK
- Testes unitários para `manager-assets-service.ts` e regras de autorização.
- Validação estrita com `rtk tsc`, `rtk lint` e `rtk test`.

---

## Tabela de Limites de Arquivo (STE-DEV R-03)

| Arquivo Planejado / Alterado | Papel Arquitetural | Limite Máximo | Estimativa Real |
| :--- | :--- | :---: | :---: |
| `src/modules/hierarchy/types.ts` | Definições de Tipos | 100 | ~60 linhas |
| `src/modules/hierarchy/server/manager-assets-service.ts` | Repositório / Service | 150 | ~95 linhas |
| `src/app/painel/actions/manager-asset-actions.ts` | Server Action | 80 | ~45 linhas |
| `src/app/painel/components/sidebar.tsx` | Componente de UI | 100 | ~90 linhas (após refatoração) |
| `src/app/painel/gestores/page.tsx` | Página Server Component | 100 | ~45 linhas |
| `src/app/painel/gestores/components/manager-card.tsx` | Componente de UI | 100 | ~85 linhas |
| `src/app/painel/gestores/components/manager-integrators-list.tsx` | Componente de UI | 100 | ~70 linhas |
| `src/app/painel/gestores/components/manager-integrator-row.tsx` | Componente de UI | 100 | ~65 linhas |
| `src/app/painel/gestores/components/unassigned-integrators-section.tsx` | Componente de UI | 100 | ~65 linhas |
| `src/app/painel/gestores/components/integrator-assets-modal.tsx` | Componente de UI | 100 | ~90 linhas |
| `src/app/painel/gestores/components/asset-status-badge.tsx` | Componente Apresentacional | 60 | ~35 linhas |

---

## Auditoria de Risco & Pontos Cegos (The Goldfish)

- **Premissas Não Confirmadas**:
  - *A ausência de gestor bloqueia o integrador?* **Não**. Foi confirmado que `managerId` nulo é estritamente uma ausência de vínculo comercial com um Master; todas as operações de clientes (`ConsumerAccount`), contratos (`ContractItem`), faturas (`Charge`) e usuários do integrador utilizam exclusivamente `organizationId` do integrador e continuam 100% ativas.
  - *Como o integrador enviará o GPS no futuro?* A interface móvel/web do integrador acionará a API Geolocation do navegador (`navigator.geolocation.getCurrentPosition`) no momento em que clicar em "Registrar Instalação / Vincular GPS", enviando as coordenadas exatas para serem armazenadas junto ao `ContractItem`.
- **Risco de Regressão em Código Existente**:
  - **Baixo/Médio**. A exclusão de "Integradores da Rede" no sidebar atinge apenas o usuário `SUPORTE`. O perfil `GESTOR` mantém seu menu intacto. A rota `/painel/integradores` continua existindo para o gestor e para retrocompatibilidade.
  - A adição de campos de GPS no schema é 100% retrocompatível (campos opcionais `nullable`), não afetando os registros já existentes no banco.
- **Conformidade de Padrões (`standards`)**: **OK**. Respeita STE-DEV R-03 (< 100 linhas por componente), arquitetura de Tenant Transactions, RBAC estrito e carregamento Lazy Loading para prevenir consultas N+1 pesadas.
- **Veredito do Goldfish**: **APROVADO PARA EXECUÇÃO (PASS)**.
