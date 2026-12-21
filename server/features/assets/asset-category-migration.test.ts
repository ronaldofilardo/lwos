import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { assetCategoryValues } from "../../../drizzle/schema";

const drizzleDir = join(import.meta.dirname, "../../../drizzle");

const journal = JSON.parse(readFileSync(join(drizzleDir, "meta/_journal.json"), "utf-8")) as {
  entries: { idx: number; when: number; tag: string }[];
};

const sqlFiles = readdirSync(drizzleDir).filter(file => file.endsWith(".sql"));
const journalTags = new Set(journal.entries.map(entry => entry.tag));
const allSql = sqlFiles.map(file => readFileSync(join(drizzleDir, file), "utf-8")).join("\n");

describe("migrações e categorias de ativo", () => {
  it.each(assetCategoryValues)("categoria %s existe em alguma migração SQL", value => {
    expect(allSql, `categoria ${value} sem migração`).toContain(`'${value}'`);
  });

  it("as categorias offshore entram por ALTER TYPE ... ADD VALUE", () => {
    const sqlText = readFileSync(join(drizzleDir, "0016_asset_offshore_categories.sql"), "utf-8");
    expect(sqlText).toContain(`ALTER TYPE "assetCategory" ADD VALUE IF NOT EXISTS 'CONTA_CORRENTE_OFFSHORE'`);
    expect(sqlText).toContain(`ALTER TYPE "assetCategory" ADD VALUE IF NOT EXISTS 'INVESTIMENTOS_OFFSHORE'`);
  });

  it("o journal mantém idx sequencial e timestamps estritamente crescentes", () => {
    const idxs = journal.entries.map(entry => entry.idx);
    expect(idxs).toEqual(journal.entries.map((_entry, position) => position));
    const timestampsAscending = journal.entries.every(
      (entry, position) => position === 0 || entry.when > journal.entries[position - 1].when
    );
    expect(timestampsAscending).toBe(true);
  });

  it.each(journal.entries)("entrada $tag do journal tem arquivo SQL correspondente", entry => {
    expect(sqlFiles).toContain(`${entry.tag}.sql`);
  });

  it.each(sqlFiles)("arquivo %s está registrado no journal", sqlFile => {
    const tag = sqlFile.replace(/\.sql$/, "");
    expect(journalTags.has(tag), `${sqlFile} fora do _journal.json`).toBe(true);
  });
});
