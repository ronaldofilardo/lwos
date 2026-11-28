# Busca Automática de CEP no Modal "Novo Imóvel" (ViaCEP / BrasilAPI)

## Contexto & Objetivo
- **Projeto**: `c:\apps\LWOS`
- **Objetivo**: Garantir que, no modal "Novo Imóvel" (e "Editar Imóvel"), a inserção/digitação do CEP consulte a API já integrada no sistema (`useCepLookup` via `utils.address.lookupCep.fetch` que consome ViaCEP com fallback para BrasilAPI) e preencha automaticamente todos os campos de endereço relativos ao imóvel: Estado (`uf`), Cidade (`propertyCity`), Logradouro (`street`), Bairro (`neighborhood`), Descrição padrão (`description`), e os campos de cartório correspondentes (`registryCity`, `registryUf`) caso estejam vazios.
- **Standards Injetados**: `tech-stack.md`, `frontend/ui-components.md`, `ste-dev` (R-03 limites < 100 linhas por arquivo, R-04 UI declarativa).

## Requisitos & Critérios de Aceitação
- [ ] **Digitação & Colagem de CEP**: O input de CEP deve aceitar 8 dígitos ou formato com máscara (`00000-000` / `00.000-000`), limpando caracteres não numéricos.
- [ ] **Gatilhos de Busca**:
  - Automático ao completar 8 dígitos no `onChange`.
  - No evento `onBlur` (se tiver 8 dígitos e for diferente da última busca).
  - No evento `onKeyDown` (tecla Enter).
  - Botão/ícone visual de busca (ícone de lupa/pin) clicável ao lado do input para busca manual se desejado.
- [ ] **Preenchimento dos Campos do Imóvel**:
  - `uf`: preenchido com a UF retornada (validada na lista `UFS`).
  - `propertyCity`: preenchido com a cidade retornada.
  - `street`: preenchido com o logradouro.
  - `neighborhood`: preenchido com o bairro.
  - `description`: se o campo estiver vazio, preencher com `${street}, ${neighborhood}, ${city}/${uf}`.
  - `registryUf`: se vazio, preencher com a UF do imóvel.
  - `registryCity`: se vazio, preencher com a cidade do imóvel.
- [ ] **Feedback Visual**:
  - Exibir spinner (`Loader2 animate-spin`) enquanto a requisição estiver pendente.
  - Toast de sucesso via Sonner: `toast.success("Endereço preenchido: Cidade - UF")`.
  - Toast de aviso caso não localizado (já nativo do `useCepLookup`).
- [ ] **Modularização STE-DEV R-03**:
  - O arquivo atual `PropertyLocationFields.tsx` possui 163 linhas (acima do teto de 100 linhas da regra R-03).
  - Será refatorado e dividido em:
    1. `client/src/features/properties/PropertyCepField.tsx` (~60 linhas): componente atômico responsável pelo input de CEP, máscara, gatilhos (change/blur/enter), botão de busca e loading.
    2. `client/src/features/properties/PropertyLocationFields.tsx` (~85 linhas): orquestrador dos campos de localização e tipo de imóvel.

## Plano de Implementação (The Elephant)
1. **Componente Atômico `PropertyCepField.tsx`**:
   - Criação do componente com máscara de CEP (`00000-000`), integração com `useCepLookup`, botão de busca e disparo do patch de preenchimento completo.
2. **Refatoração de `PropertyLocationFields.tsx`**:
   - Redução para menos de 100 linhas, consumindo `PropertyCepField`.
   - Garantir que o preenchimento propague `propertyCity`, `uf`, `street`, `neighborhood`, `description`, `registryUf`, `registryCity`.
3. **Validação & Testes**:
   - Teste com CEP válido, inválido e colagem com máscara.
   - Verificação estrita de contagem de linhas e regras STE-DEV R-03.

## Auditoria de Risco & Pontos Cegos (The Goldfish)
- **Premissas Não Confirmadas**: Nenhuma. O roteador tRPC `address.lookupCep` já está implementado e validado em produção, com clientes ViaCEP e BrasilAPI com timeout de 4000ms.
- **Risco de Regressão em Código Existente**: Baixo. As alterações concentram-se estritamente no formulário de endereço do imóvel no front-end, sem alterar o schema do banco nem a validação do Zod no back-end.
- **Conformidade de Padrões (`standards`)**: 100% aderente a STE-DEV R-03 (< 100 linhas por arquivo), sem adição de `eslint-disable`.
- **Veredito do Goldfish**: **APROVADO PARA EXECUÇÃO (PASS)**.
