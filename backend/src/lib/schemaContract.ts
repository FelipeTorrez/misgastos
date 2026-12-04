/**
 * Contrato esquema <-> código (correctivo de MG-080).
 *
 * `transactions.metadata` se leía desde hace meses antes de que la creara
 * `009_transactions_metadata.sql`; al desplegar MG-080 TODA la ingesta devolvió
 * 500. Este módulo contrasta, sin red ni base de datos, los `.select("...")`
 * literales de `backend/src` contra el DDL de `supabase/migrations/*.sql`.
 *
 * Alcance deliberado:
 *  - SQL: `create table [if not exists] X (...)` y
 *    `alter table X add column [if not exists] C`.
 *  - TS: `.from("tabla")` seguido de `.select("...")` en la misma cadena, con
 *    literales estáticos (una plantilla con `${...}` se ignora).
 *  - En el select se ignoran `*` y las relaciones embebidas/agregados con
 *    paréntesis (`categories(name, slug)`, `count(*)`); se resuelve el alias
 *    (`al:col`) y se toma la columna base de operadores JSON (`metadata->>x`).
 *
 * Las columnas fantasma que ya existen hoy NO se corrigen aquí: van a
 * `backend/tests/schemaAllowlist.json` con su motivo para que el test nazca
 * verde y el hueco quede visible.
 */

export type SqlFile = { file: string; text: string };
export type TsFile = { file: string; text: string };

/** Columna leída por el código que no aparece en el DDL. `column: "*"` = tabla desconocida. */
export type SchemaFinding = { file: string; table: string; column: string };

/** Entrada de excepción: siempre lleva motivo y puede acotarse a un archivo. */
export type AllowlistEntry = { table: string; column: string; reason: string; file?: string };

export type ParsedSchema = {
  tables: ReadonlySet<string>;
  /** Claves `${tabla}.${columna}` en minúsculas. */
  columns: ReadonlySet<string>;
};

export type FromChain = { table: string; columns: string[] };

const columnKey = (table: string, column: string) => `${table}.${column}`;

function unquoteIdent(part: string): string {
  return part.replace(/^"(.*)"$/, "$1").replace(/""/g, '"');
}

/** `public."Transactions"` -> `transactions`. */
export function normalizeTable(raw: string): string {
  const parts = raw.trim().split(".");
  return unquoteIdent(parts[parts.length - 1] ?? "").toLowerCase();
}

/**
 * Devuelve el índice justo después del cierre de la comilla que empieza en `i`.
 * Soporta comillas dobles/escapadas (`""`, `''`), backslash y, en plantillas,
 * `${...}` (cuyo contenido se salta con llaves balanceadas).
 */
function skipQuoted(src: string, i: number): number {
  const quote = src[i];
  if (quote !== "'" && quote !== '"' && quote !== "`") return i;
  i++;
  while (i < src.length) {
    const c = src[i];
    if (c === "\\") {
      i += 2;
      continue;
    }
    if (c === quote) {
      if ((quote === "'" || quote === '"') && src[i + 1] === quote) {
        i += 2;
        continue;
      }
      return i + 1;
    }
    if (quote === "`" && c === "$" && src[i + 1] === "{") {
      i = skipBraced(src, i + 1) + 1;
      continue;
    }
    i++;
  }
  return i;
}

/** `i` apunta a `{`; devuelve el índice del `}` que lo cierra. */
function skipBraced(src: string, i: number): number {
  let depth = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === "'" || c === '"' || c === "`") {
      i = skipQuoted(src, i);
      continue;
    }
    if (c === "{") depth++;
    else if (c === "}") {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return src.length - 1;
}

/** `i` apunta a `(`; devuelve el índice del `)` que lo cierra (o -1). */
function findMatchingParen(src: string, i: number): number {
  let depth = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === "'" || c === '"' || c === "`") {
      i = skipQuoted(src, i);
      continue;
    }
    if (c === "(") depth++;
    else if (c === ")") {
      depth--;
      if (depth === 0) return i;
    }
    i++;
  }
  return -1;
}

/** Separa por `sep` sólo a nivel 0, respetando comillas y paréntesis/corchetes. */
function splitTopLevel(text: string, sep: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let depth = 0;
  let i = 0;
  while (i < text.length) {
    const c = text[i];
    if (c === "'" || c === '"' || c === "`") {
      i = skipQuoted(text, i);
      continue;
    }
    if (c === "(" || c === "[" || c === "{") depth++;
    else if (c === ")" || c === "]" || c === "}") depth = Math.max(0, depth - 1);
    else if (c === sep && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
    i++;
  }
  parts.push(text.slice(start));
  return parts;
}

/** Quita `-- ...` y `/* ... *\/` fuera de comillas, conservando los saltos de línea. */
function stripSqlComments(sql: string): string {
  let out = "";
  let i = 0;
  while (i < sql.length) {
    const c = sql[i];
    if (c === "'" || c === '"' || c === "`") {
      const end = skipQuoted(sql, i);
      out += sql.slice(i, end);
      i = end;
      continue;
    }
    if (c === "-" && sql[i + 1] === "-") {
      while (i < sql.length && sql[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && sql[i + 1] === "*") {
      i += 2;
      while (i < sql.length && !(sql[i] === "*" && sql[i + 1] === "/")) i++;
      i += 2;
      out += "\n";
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

/** Quita `// ...` y `/* ... *\/` de TS fuera de comillas/plantillas. */
function stripTsComments(src: string): string {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (c === "'" || c === '"' || c === "`") {
      const end = skipQuoted(src, i);
      out += src.slice(i, end);
      i = end;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      i += 2;
      while (i < src.length && !(src[i] === "*" && src[i + 1] === "/")) i++;
      i += 2;
      out += "\n";
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

type StringLiteral = { value: string; end: number; dynamic: boolean };

/** Lee un literal de cadena que empieza en (o después de espacios en) `start`. */
function readStringLiteral(src: string, start: number): StringLiteral | null {
  let i = start;
  while (i < src.length && /\s/.test(src[i])) i++;
  const quote = src[i];
  if (quote !== '"' && quote !== "'" && quote !== "`") return null;

  let value = "";
  let dynamic = false;
  i++;
  while (i < src.length) {
    const c = src[i];
    if (c === "\\") {
      value += src[i + 1] ?? "";
      i += 2;
      continue;
    }
    if (c === quote) return { value, end: i + 1, dynamic };
    if (quote === "`" && c === "$" && src[i + 1] === "{") {
      dynamic = true;
      i = skipBraced(src, i + 1) + 1;
      continue;
    }
    value += c;
    i++;
  }
  return null;
}

const NON_COLUMN_ENTRY = /^(constraint|primary|unique|foreign|check|exclude|like|table)\b/i;

/** Primera palabra de una definición de columna dentro de `create table`. */
function columnNameFromDef(def: string): string | null {
  const trimmed = def.trim();
  if (!trimmed || NON_COLUMN_ENTRY.test(trimmed)) return null;
  const m = /^("(?:[^"]|"")+"|[A-Za-z_][\w$]*)/.exec(trimmed);
  if (!m) return null;
  return unquoteIdent(m[1]).toLowerCase();
}

const CREATE_TABLE_RE =
  /\bcreate\s+table\s+(?:if\s+not\s+exists\s+)?("?[A-Za-z_][\w$]*"?(?:\s*\.\s*"?[A-Za-z_][\w$]*"?)?)\s*\(/gi;
const ALTER_TABLE_RE =
  /\balter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?("?[A-Za-z_][\w$]*"?(?:\s*\.\s*"?[A-Za-z_][\w$]*"?)?)/gi;
const ADD_COLUMN_RE = /\badd\s+column\s+(?:if\s+not\s+exists\s+)?("(?:[^"]|"")+"|[A-Za-z_][\w$]*)/gi;

/**
 * Construye el Set de `(tabla, columna)` a partir del DDL.
 * Sólo entiende `create table` y `alter table ... add column`, que es todo lo
 * que usan las migraciones actuales (001-009) para definir columnas.
 */
export function parseSchema(files: readonly SqlFile[]): ParsedSchema {
  const tables = new Set<string>();
  const columns = new Set<string>();

  for (const { text } of files) {
    const sql = stripSqlComments(text);

    for (const m of sql.matchAll(CREATE_TABLE_RE)) {
      const table = normalizeTable(m[1]);
      if (!table) continue;
      const open = (m.index ?? 0) + m[0].length - 1;
      const close = findMatchingParen(sql, open);
      if (close < 0) continue;
      tables.add(table);
      const body = sql.slice(open + 1, close);
      for (const def of splitTopLevel(body, ",")) {
        const column = columnNameFromDef(def);
        if (column) columns.add(columnKey(table, column));
      }
    }

    for (const m of sql.matchAll(ALTER_TABLE_RE)) {
      const table = normalizeTable(m[1]);
      if (!table) continue;
      // Una sentencia `alter table` puede añadir varias columnas (004).
      const start = (m.index ?? 0) + m[0].length;
      const semi = sql.indexOf(";", start);
      const statement = sql.slice(start, semi === -1 ? sql.length : semi);
      tables.add(table);
      for (const add of statement.matchAll(ADD_COLUMN_RE)) {
        const column = unquoteIdent(add[1]).toLowerCase();
        columns.add(columnKey(table, column));
      }
    }
  }

  return { tables, columns };
}

/**
 * Columnas de un literal de `.select(...)`.
 * Ignora `*`, relaciones/agregados con paréntesis, resuelve alias (`al:col`) y
 * toma la columna base de `col::type` y de `col->>clave` / `col#>ruta`.
 */
export function parseSelectColumns(list: string): string[] {
  const columns: string[] = [];
  for (const rawPart of splitTopLevel(list, ",")) {
    let part = rawPart.trim();
    if (!part) continue;
    // Relación embebida (`categories(name, slug)`), agregado (`count(*)`) o
    // hint (`categories!inner(...)`): fuera de alcance por diseño.
    if (part.includes("(")) continue;

    const cast = part.indexOf("::");
    if (cast !== -1) part = part.slice(0, cast);

    const alias = /^[A-Za-z_][\w$]*\s*:\s*(.+)$/.exec(part);
    if (alias) part = alias[1].trim();

    const operator = part.search(/->|#>/);
    if (operator !== -1) part = part.slice(0, operator);

    part = part.trim().toLowerCase();
    if (!part || part === "*") continue;
    // Sintaxis desconocida: no se inventa una columna ni se reporta como error.
    if (!/^[A-Za-z_][\w$]*$/.test(part)) continue;
    columns.push(part);
  }
  return columns;
}

/**
 * Cadenas `.from("tabla")....select("...")` de un archivo TS.
 * Una cadena puede incluir `.insert(...)`, `.update(...)`, `.delete()` antes del
 * `.select()`, por eso se recorren los métodos hasta que la cadena se corta.
 */
export function extractFromChains(source: string): FromChain[] {
  const text = stripTsComments(source);
  const chains: FromChain[] = [];
  const fromRe = /\.from\s*\(/g;

  for (const m of text.matchAll(fromRe)) {
    const open = (m.index ?? 0) + m[0].length - 1;
    const close = findMatchingParen(text, open);
    if (close < 0) break;

    const literal = readStringLiteral(text, open + 1);
    if (!literal || literal.dynamic) continue;
    const table = normalizeTable(literal.value);
    if (!table) continue;

    const columns: string[] = [];
    let pos = close + 1;
    for (;;) {
      while (pos < text.length && /\s/.test(text[pos])) pos++;
      if (text[pos] !== ".") break;
      const methodMatch = /^[A-Za-z_$][\w$]*/.exec(text.slice(pos + 1));
      if (!methodMatch) break;
      const method = methodMatch[0];
      let p = pos + 1 + method.length;
      while (p < text.length && /\s/.test(text[p])) p++;
      if (text[p] !== "(") break;
      const methodClose = findMatchingParen(text, p);
      if (methodClose < 0) break;

      if (method === "select") {
        const arg = readStringLiteral(text, p + 1);
        if (arg && !arg.dynamic) columns.push(...parseSelectColumns(arg.value));
      }
      pos = methodClose + 1;
    }

    if (columns.length > 0) chains.push({ table, columns });
  }

  return chains;
}

/**
 * Hallazgos `(archivo, tabla, columna)` de los selects literales contra el DDL.
 * Una tabla que no está en ninguna migración se reporta con `column: "*"`.
 * Se deduplica por archivo/tabla/columna para que el reporte sea legible.
 */
export function findSchemaFindings(input: {
  sql: readonly SqlFile[];
  ts: readonly TsFile[];
}): SchemaFinding[] {
  const schema = parseSchema(input.sql);
  const seen = new Set<string>();
  const findings: SchemaFinding[] = [];

  const push = (finding: SchemaFinding) => {
    const key = `${finding.file}|${finding.table}|${finding.column}`;
    if (seen.has(key)) return;
    seen.add(key);
    findings.push(finding);
  };

  for (const file of input.ts) {
    for (const chain of extractFromChains(file.text)) {
      if (!schema.tables.has(chain.table)) {
        push({ file: file.file, table: chain.table, column: "*" });
        continue;
      }
      for (const column of chain.columns) {
        if (schema.columns.has(columnKey(chain.table, column))) continue;
        push({ file: file.file, table: chain.table, column });
      }
    }
  }

  return findings;
}

function normalizePath(path: string): string {
  return path.replace(/\\/g, "/").replace(/^\.\//, "");
}

/** Una entrada aplica por tabla+columna y, si trae `file`, también por archivo. */
export function isAllowlisted(finding: SchemaFinding, entry: AllowlistEntry): boolean {
  if (entry.table !== finding.table || entry.column !== finding.column) return false;
  if (entry.file && normalizePath(entry.file) !== normalizePath(finding.file)) return false;
  return true;
}

/** Hallazgos que no cubre ninguna entrada del allowlist. */
export function filterAllowlisted(
  findings: readonly SchemaFinding[],
  allowlist: readonly AllowlistEntry[]
): SchemaFinding[] {
  return findings.filter((finding) => !allowlist.some((entry) => isAllowlisted(finding, entry)));
}
