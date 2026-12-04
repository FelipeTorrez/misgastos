import { readFileSync, readdirSync } from "node:fs";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  extractFromChains,
  filterAllowlisted,
  findSchemaFindings,
  parseSchema,
  parseSelectColumns,
  type AllowlistEntry,
  type SchemaFinding,
  type SqlFile,
  type TsFile,
} from "../src/lib/schemaContract.js";

const HERE = dirname(fileURLToPath(import.meta.url));
const SRC_DIR = resolve(HERE, "../src");
const MIGRATIONS_DIR = resolve(HERE, "../../supabase/migrations");
const ALLOWLIST_PATH = resolve(HERE, "schemaAllowlist.json");

function listFiles(dir: string, extension: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...listFiles(full, extension));
    else if (extname(entry.name) === extension) out.push(full);
  }
  return out.sort();
}

const relative = (absolute: string) => absolute.slice(SRC_DIR.length + 1).replace(/\\/g, "/");

function readTsSources(): TsFile[] {
  return listFiles(SRC_DIR, ".ts").map((path) => ({
    file: relative(path),
    text: readFileSync(path, "utf8"),
  }));
}

function readSqlSources(): SqlFile[] {
  return listFiles(MIGRATIONS_DIR, ".sql").map((path) => ({
    file: path.slice(MIGRATIONS_DIR.length + 1).replace(/\\/g, "/"),
    text: readFileSync(path, "utf8"),
  }));
}

function readAllowlist(): AllowlistEntry[] {
  return JSON.parse(readFileSync(ALLOWLIST_PATH, "utf8")) as AllowlistEntry[];
}

// Fixture mínimo: una tabla "normal", una relación y una columna JSON interna.
const FIXTURE_SQL = `
create table demo (
  id uuid primary key,
  amount bigint not null,
  category_id uuid,
  metadata jsonb default '{}',
  constraint demo_amount_check check (amount >= 0)
);
create table categories (
  id uuid primary key,
  name text,
  slug text
);
`;

function findingsFor(ts: string, sql = FIXTURE_SQL): SchemaFinding[] {
  return findSchemaFindings({
    sql: [{ file: "fixture.sql", text: sql }],
    ts: [{ file: "fixture.ts", text: ts }],
  });
}

describe("schemaContract — parser de selects", () => {
  it("resuelve alias, casts y operadores JSON a la columna base", () => {
    expect(parseSelectColumns("id, amount, cat:category_id, amount::text, metadata->>matched_rule")).toEqual([
      "id",
      "amount",
      "category_id",
      "amount",
      "metadata",
    ]);
  });

  it("ignora '*' y las relaciones embebidas con paréntesis", () => {
    expect(parseSelectColumns("*, categories(name, slug)")).toEqual([]);
    expect(parseSelectColumns("*")).toEqual([]);
  });
});

describe("schemaContract — contrato código <-> DDL", () => {
  it("reporta una columna que no existe en el DDL", () => {
    const findings = findingsFor(`supabase.from("demo").select("id, no_existe");`);
    expect(findings).toEqual([{ file: "fixture.ts", table: "demo", column: "no_existe" }]);
  });

  it("no reporta nada con '*' ni con relaciones", () => {
    expect(findingsFor(`supabase.from("demo").select("*, categories(name, slug)");`)).toEqual([]);
  });

  it("resuelve metadata->>x a metadata (JSON interno, no columna nueva)", () => {
    expect(findingsFor(`supabase.from("demo").select("metadata->>matched_rule");`)).toEqual([]);
  });

  it("lee create table if not exists y alter table add column", () => {
    const sql = `
      create table if not exists public.demo (id uuid primary key);
      alter table public.demo
        add column if not exists dedup_key text,
        add column if not exists metadata jsonb;
    `;
    expect(findingsFor(`supabase.from("demo").select("id, dedup_key, metadata");`, sql)).toEqual([]);
    expect(findingsFor(`supabase.from("demo").select("id, ghost");`, sql)).toEqual([
      { file: "fixture.ts", table: "demo", column: "ghost" },
    ]);
  });

  it("encuentra el select en cadenas multilínea aunque haya un insert antes", () => {
    const ts = `
      await supabase
        .from("demo")
        .insert({ id: "x", amount: 1 })
        .select()
        .single();
      await supabase
        .from("demo")
        .select("id, no_existe")
        .eq("id", "x");
    `;
    expect(findingsFor(ts)).toEqual([{ file: "fixture.ts", table: "demo", column: "no_existe" }]);
  });

  it("ignora selects dinámicos y tablas pasadas por variable", () => {
    expect(findingsFor(`
      supabase.from("demo").select(col);
      supabase.from(table).select("no_existe");
      supabase.from("demo").select(\`id, \${extra}\`);
    `)).toEqual([]);
  });

  it("reporta la tabla completa cuando no está en ninguna migración", () => {
    expect(findingsFor(`supabase.from("ghost").select("id");`)).toEqual([
      { file: "fixture.ts", table: "ghost", column: "*" },
    ]);
  });
});

describe("schemaContract — repo real", () => {
  it("parsea todas las migraciones (001-009)", () => {
    const schema = parseSchema(readSqlSources());
    // 8 tablas de 001 + user_settings (006); sin duplicados.
    expect([...schema.tables].sort()).toEqual([
      "accounts",
      "budgets",
      "categories",
      "financial_sources",
      "raw_events",
      "rules",
      "transactions",
      "user_settings",
    ]);
    // Columnas que sólo existen por alter table: si el parser deja de verlas,
    // el test de abajo fallaría con 3 falsos positivos.
    expect(schema.columns.has("transactions.source")).toBe(true);
    expect(schema.columns.has("transactions.direction")).toBe(true);
    expect(schema.columns.has("transactions.counterparty")).toBe(true);
    expect(schema.columns.has("transactions.dedup_key")).toBe(true);
    expect(schema.columns.has("transactions.metadata")).toBe(true);
  });

  it("no encuentra columnas fuera del DDL salvo las del allowlist", () => {
    const ts = readTsSources();
    // Guarda contra un falso verde: si el escáner dejara de leer cadenas, el
    // repo produciría 0 selects y el contrato no verificaría nada.
    const chains = ts.flatMap((file) => extractFromChains(file.text));
    expect(new Set(chains.map((chain) => chain.table)).size).toBeGreaterThanOrEqual(6);
    expect(chains.flatMap((chain) => chain.columns).length).toBeGreaterThanOrEqual(40);

    const allowlist = readAllowlist();
    const findings = findSchemaFindings({ sql: readSqlSources(), ts });
    const unexpected = filterAllowlisted(findings, allowlist);

    expect(unexpected, `columnas leídas por el código que no existen en supabase/migrations:\n${JSON.stringify(unexpected, null, 2)}`).toEqual([]);
  });

  it("toda entrada del allowlist tiene motivo y no sobra", () => {
    const allowlist = readAllowlist();
    for (const entry of allowlist) {
      expect(entry.reason?.trim().length ?? 0).toBeGreaterThan(0);
    }

    const findings = findSchemaFindings({ sql: readSqlSources(), ts: readTsSources() });
    const stale = allowlist.filter(
      (entry) => !findings.some((finding) => finding.table === entry.table && finding.column === entry.column)
    );
    expect(stale, `entradas del allowlist que ya no aplican (¿se corrigió el código?):\n${JSON.stringify(stale, null, 2)}`).toEqual([]);
  });
});
