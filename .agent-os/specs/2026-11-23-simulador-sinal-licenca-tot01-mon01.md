# Spec: Inventário Central de Hardware Khroma, Cadeia de Custódia Distribuidor e Simulador de Sinal de Licença (TOT01 + MON01)

## Contexto & Objetivo
- **Projeto**: `C:\apps\khroma`
- **Objetivo**:
  1. **Inventário Central de Hardware do SUPORTE**: Implementar o cadastro e controle global de números de série físicos de equipamentos Khroma (`TOT01`), garantindo que apenas equipamentos legitimamente cadastrados e consignados a um Integrador possam ser instalados em clientes finais (1 totem = 1 instalação física ativa).
  2. **Cadeia de Rastreabilidade em 2 Fases (Anti-Extravio)**:
     - O Suporte despacha para o Gestor Distribuidor (`isDistributor: true`), entrando em status `EM_TRANSITO_GESTOR`. O Gestor clica em "Confirmar Recebimento" para efetivar a entrada em `ESTOQUE_GESTOR`.
     - O Gestor Distribuidor despacha para um Integrador da sua carteira (`integrator.managerId == gestor.id`), entrando em `EM_TRANSITO_INTEGRADOR`. O Integrador clica em "Confirmar Recebimento" para entrar em `ESTOQUE_INTEGRADOR`.
     - Se o integrador estiver em região de custódia direta Khroma (`managerId: null`), o Suporte pode despachar diretamente ao integrador.
  3. **Regras de Comodato, RMA e Logística Reversa**:
     - O contrato de comodato (24 meses) pertence à organização do **Integrador**.
     - Em caso de defeito e troca (RMA), o novo S/N despachado pelo Suporte herda o saldo restante de meses de comodato do S/N antigo.
     - **Logística Reversa / Devolução**: O Gestor Distribuidor pode registrar a devolução de um equipamento desinstalado. Ao devolver, o faturamento do comodato e das soluções cessa imediatamente para o integrador, e o totem volta ao estoque do gestor distribuidor para ser ofertado a outro parceiro.
  4. **Faturamento no Ato da Instalação (Regra D-33)**:
     - No momento em que o totem é instalado no condomínio com status `LIGADO`, a 1ª mensalidade cheia é cobrada no ato; a 2ª cobra proporcional de ponte (dias/30) para alinhar o vencimento; e a 3ª em diante é integral recorrente. A franquia do serviço (`MON01`) vem embutida na mensalidade do hardware (`TOT01`).
  5. **Motor de Entitlement & Simulador de Sinal para o Parceiro de Vigilância**:
     - O CRM Khroma atua como autoridade de licenciamento (Gatekeeper).
     - O parceiro de vigilância/VMS só libera o streaming se o sinal for `AUTHORIZED: true`.
- **Standards Injetados**:
  - `tech-stack.md` (Next.js 15 App Router, Prisma ORM, PostgreSQL, Tailwind CSS, TypeScript estrito, Vitest)
  - `architecture/clean-code.md` (STE-DEV R-03: Um arquivo, um papel; R-05: Domínio puro)
  - `api/response-format.md` (FormState padronizado com `ok`, `message`, `data`, `fieldErrors`)
  - `frontend/ui-components.md` (Tokens OKLCH, Dark/Light Mode nativo, WCAG AAA)

---

## Requisitos & Critérios de Aceitação

- [x] **CA-01 (Cadastro Central de Hardware no SUPORTE)**: O Suporte cadastra S/Ns para o produto `TOT01` na tela de catálogo.
- [x] **CA-02 (Barreira Anti-Spoofing na Instalação)**: Bloqueia instalação se o S/N não estiver na custódia confirmada do integrador logado.
- [x] **CA-03 (Herança de Comodato em RMA)**: Saldo restante transferido para o novo S/N.
- [x] **CA-04 (Despacho e Aceite em 2 Fases - Gestor Distribuidor)**:
  - Suporte despacha para Gestor Distribuidor $\rightarrow$ `EM_TRANSITO_GESTOR`.
  - Gestor Distribuidor confirma recebimento $\rightarrow$ `ESTOQUE_GESTOR`.
  - Gestor Distribuidor despacha para Integrador de sua equipe $\rightarrow$ `EM_TRANSITO_INTEGRADOR`.
  - Integrador confirma recebimento $\rightarrow$ `ESTOQUE_INTEGRADOR` (pronto para instalação).
- [x] **CA-05 (Logística Reversa / Parada de Cobrança)**: Gestor registra devolução de um totem instalado/desinstalado. O vínculo com o cliente é removido, a cobrança do integrador cessa, e o totem volta a ficar disponível no estoque do distribuidor.
- [x] **CA-06 (Faturamento Integrado D-33)**: 1ª integral, 2ª ponte proporcional, 3ª cheia recorrente.
- [x] **CA-07 (Simulador de Sinal de Licença)**: Painel interativo com avaliação em cascata e visualizador de streaming.

---

## Auditoria de Risco & Pontos Cegos (The Goldfish)
- **Veredito do Goldfish**: **APROVADO PARA EXECUÇÃO (PASS)**.
