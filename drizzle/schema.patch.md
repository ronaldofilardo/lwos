# Patch manual no schema.ts

No arquivo `drizzle/schema.ts`, dentro da tabela `people`,
após a linha `spouseName: varchar("spouseName", { length: 160 }),`
adicionar:

```ts
    // CPF do cônjuge de FILHO/NETO/BISNETO — opcional, sem criar Person separada.
    spouseCpf: varchar("spouseCpf", { length: 20 }),
```

Trecho resultante:

```ts
    spouseName: varchar("spouseName", { length: 160 }),
    // CPF do cônjuge de FILHO/NETO/BISNETO — opcional, sem criar Person separada.
    spouseCpf: varchar("spouseCpf", { length: 20 }),
    // Fase 3: marca a pessoa titular/responsável da família...
    isPrimaryContact: boolean("isPrimaryContact").default(false).notNull(),
```

> O arquivo schema.ts tem 500+ linhas e não é entregue inteiro
> para evitar sobrescrever alterações não rastreadas.
> Aplique este patch manualmente ou via `str_replace`.
