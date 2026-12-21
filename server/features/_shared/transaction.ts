/**
 * Executa `fn` dentro de `db.transaction` quando disponível; em mocks unitários
 * sem `transaction`, executa diretamente sobre `db`.
 */
export async function runInTransaction<TDb extends { transaction?: unknown }, TResult>(
  db: TDb,
  operation: (tx: TDb) => Promise<TResult>
): Promise<TResult> {
  if (typeof db.transaction === "function") {
    return (db.transaction as (cb: (tx: TDb) => Promise<TResult>) => Promise<TResult>)(
      operation
    );
  }
  return operation(db);
}
