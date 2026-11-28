# Matriz de Compatibilidade Hardware x Serviços & Cardápio de Serviços no Contrato

## Contexto & Objetivo
- **Projeto**: `khroma` (CRM KHROMA)
- **Objetivo**: Garantir que o integrador só consiga vincular a um equipamento físico (ex: Totem) os serviços e licenças adicionais que o SUPORTE explicitamente homologou no catálogo (`ProductServiceLink`). Os serviços adicionais selecionados a partir do cardápio homologado acrescem o valor da fatura mensal do consumidor e geram apuração correspondente.
- **Standards Injetados**:
  - `architecture/clean-code.md` (responsabilidade única e funções puras de domínio)
  - `architecture/elephant-goldfish.md` (EGM: Elephant + Goldfish + STE-DEV)
  - `database/prisma-database.md` (integridade relacional, idempotência e auditoria)
  - `frontend/ui-components.md` (feedback visual claro e cardápio estrito)

## Requisitos & Critérios de Aceitação
- [ ] **CA-1 (Domínio Puro - R-05)**: Criar função pura de validação `validateHardwareServiceCompatibility(allowedServiceIds, selectedServiceIds)` e cálculo de composição `calculateAssetWithAddonsTotal(basePrice, addonPrices)` em `domain/contract-hardware-services-rules.ts`.
- [ ] **CA-2 (Testes Unitários Lineares - R-03/§5.1)**: Testes unitários puros cobrindo 100% dos cenários de compatibilidade, duplicidade e cálculo composto em `domain/contract-hardware-services-rules.test.ts`.
- [ ] **CA-3 (Bloqueio Rígido no Backend)**:
  - Ao criar ativo físico com `serviceIds` adicionais, validar que todos os IDs pertencem a `ProductServiceLink` do hardware selecionado.
  - Ao vincular serviço avulso a um equipamento pai (`parentItemId`), validar que o serviço é homologado para o hardware do item pai e que não está duplicado.
- [ ] **CA-4 (Cardápio Restrito na UI)**:
  - No formulário de alocação de ativo (`CatalogAssetForm.tsx`), se o hardware não possuir serviços homologados em `ProductServiceLink`, **não** fazer fallback para listar todos os serviços gerais do sistema. Exibir aviso amigável de que o equipamento não possui opcionais no cardápio.
  - Se possuir serviços homologados, exibir exclusivamente o cardápio homologado com o valor de acréscimo mensal (+ R$ XX,XX/mês) e soma total em tempo real.
- [ ] **CA-5 (Limites de Arquivo STE-DEV R-03)**:
  - `contract-hardware-services-rules.ts`: $\le 60$ linhas.
  - `contract-hardware-services-rules.test.ts`: $\le 50$ linhas.
  - Componentes e actions respeitando os limites canônicos da stack.

## Plano de Implementação (The Elephant)
1. **Fatia 1: Domínio Puro & Testes Unitários**
   - Criar `src/modules/contracts/domain/contract-hardware-services-rules.ts` ($\le 60$ linhas, complexidade $\le 5$).
   - Criar `src/modules/contracts/domain/contract-hardware-services-rules.test.ts` ($\le 50$ linhas, testes lineares sem condicionais).
2. **Fatia 2: Validação no Backend (`contracts-service.ts`)**
   - Adicionar helper interno cirúrgico para verificação de compatibilidade consultando `ProductServiceLink`.
   - Lançar `ValidationError` determinístico se o integrador tentar enviar serviço fora do cardápio do hardware.
   - Tratar duplicidade de serviço acoplado ao mesmo equipamento.
3. **Fatia 3: Ajuste de Apresentação do Cardápio na UI (`CatalogAssetForm.tsx` & `ServiceCheckboxList.tsx`)**
   - Ajustar `CatalogAssetForm.tsx` para não fazer fallback para `generalServices` quando `associatedServices.length === 0`.
   - Exibir mensagem amigável quando o equipamento não tiver opcionais homologados.
4. **Fatia 4: Validação & Portão de Qualidade**
   - Rodar `pnpm vitest run` nos testes do módulo.
   - Rodar `pnpm lint` e `pnpm tsc --noEmit`.

## Auditoria de Risco & Pontos Cegos (The Goldfish)
- **Premissas Não Confirmadas**:
  - *Premissa*: Todos os hardwares atuais possuem serviços cadastrados em `ProductServiceLink`?
  - *Auditoria Goldfish*: Não necessariamente. Um hardware pode ser puramente físico ou ter apenas licença base sem adicionais (ex.: Totem A). Por isso a UI não pode quebrar quando `associatedServices` for vazio; deve apenas informar que não há opcionais no cardápio.
- **Risco de Regressão em Código Existente**:
  - *Baixo*: Serviços avulsos (sem equipamento pai / `parentItemId === null`, como App Morador) continuam permitidos normalmente. A trava aplica-se exclusivamente quando há hardware associado ou `parentItemId`.
- **Conformidade de Padrões (`standards`)**:
  - Domínio puro em `domain/` sem imports de Prisma ou React (R-05).
  - Regra R-03 respeitada com novos arquivos cirúrgicos em vez de inchar arquivos existentes.
- **Veredito do Goldfish**: **APROVADO PARA EXECUÇÃO (PASS)**.
