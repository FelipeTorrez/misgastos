// Sonda: correr el parser REAL sobre el texto de las compras huerfanas
import fs from "node:fs";
import pg from "pg";
const env = fs.readFileSync("C:/repos/MisGastos/backend/.env", "utf8");
const get = (k: string) => (env.match(new RegExp("^" + k + "=(.*)$", "m")) || [])[1]?.trim().replace(/^["']|["']$/g, "");
const { parseEmail } = await import("../src/modules/ingestion/parser.js");

const c = new pg.Client({ connectionString: get("DATABASE_URL"), ssl: { rejectUnauthorized: false } });
await c.connect();
const { rows } = await c.query(`
  select re.id, re.raw_content, re.received_at::date f from raw_events re
  where not exists (select 1 from transactions t where t.raw_event_id = re.id)
    and re.raw_content ~* 'compraste' and re.raw_content !~* 'test visible'
  order by re.received_at desc limit 12`);
for (const r of rows) {
  const p: any = parseEmail(r.raw_content);
  console.log(`\n${String(r.f).slice(0, 10)} | amount=${p.amount} merchant=${JSON.stringify(p.merchant)} date=${p.date} time=${p.time} conf=${p.confidence}`);
  console.log("  ", r.raw_content.replace(/\s+/g, " ").slice(0, 110));
}
await c.end();
