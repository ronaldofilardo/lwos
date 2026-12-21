# Escopo Incremental de Implementação

## Decisão de execução

O projeto avança com os requisitos confirmados. Regras jurídicas, tributárias, operacionais ou de infraestrutura sem decisão explícita são registradas como **TBD** e não são inferidas pela aplicação.

## Incremento atual

O incremento atual contempla autenticação local com sessões ativas revogáveis (fail-closed), perfis `SOCIO`, `ANALISTA`, `ADMIN` e `CLIENTE` regidos pela matriz única `shared/domain/permissions.ts`, Família/Projetos, Pessoas, documentos versionados com dispensa justificada pelo `SOCIO`, imóveis (incluindo sem matrícula), alertas de gravame, destaque de usufruto/nua-propriedade, sociedades nacionais e offshore, integralização, portal do cliente, Due Diligence em 4 pilares, LWR executivo, Proposta Financeira autônoma (aceite, recusa e contraproposta) e módulo de cálculos/ITCMD multiestado.

## Banco de dados

O banco de dados oficial do projeto é **PostgreSQL** (Neon em produção / PostgreSQL local em desenvolvimento) gerenciado via **Drizzle ORM** com migrações em `drizzle/` (atualmente `0000`–`0024`).

## Fora do escopo atual

Permanecem fora do incremento: scheduler/cron/background worker, MFA, relações sucessórias detalhadas automatizadas, procuradores, cálculo avançado de payback, recomendação Melhor Vender automatizada e recorrência Lucathi Black.
