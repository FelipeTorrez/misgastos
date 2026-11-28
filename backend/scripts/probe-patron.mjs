// Sonda SOLO LECTURA: patron temporal de los huerfanos (quota del LLM)
import fs from 'node:fs';
import pg from 'pg';
const env = fs.readFileSync('C:/repos/MisGastos/backend/.env', 'utf8');
const get = k => (env.match(new RegExp('^' + k + '=(.*)$', 'm')) || [])[1]?.trim().replace(/^["']|["']$/g, '');
const c = new pg.Client({ connectionString: get('DATABASE_URL'), ssl: { rejectUnauthorized: false } });
await c.connect();
const q = async (l, s) => { const r = await c.query(s); console.log('\n## ' + l); r.rows.forEach(x => console.log(JSON.stringify(x))); return r.rows; };

await q('huerfanos vs transacciones por dia (ultimos 12 dias)', `
 select d::date dia,
  (select count(*) from transactions t where t.created_at::date = d::date) tx,
  (select count(*) from raw_events r where r.created_at::date = d::date and not exists (select 1 from transactions t where t.raw_event_id = r.id)) huerfanos
 from generate_series(now()::date - 11, now()::date, '1 day') d order by 1 desc`);

await q('los huérfanos de compra: que hora y que tx hubo ese dia', `
 select re.received_at, left(regexp_replace(re.raw_content,'\\s+',' ','g'),60) txt,
  (select max(t.created_at) from transactions t where t.created_at::date = re.created_at::date and t.created_at < re.created_at) ultima_tx_antes
 from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id)
  and re.raw_content ~* 'compraste' order by re.received_at desc limit 8`);

await q('metadata: tiene guard? (prueba del catch silencioso)', `
 select coalesce(metadata->>'guard','SIN_GUARD') guard, coalesce(metadata->>'allowlist_hit','-') allow, count(*) n
 from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id)
  and raw_content ~* 'compraste' group by 1,2 order by 3 desc`);

await q('eventos con guard=false vs total', `
 select count(*) filter (where metadata->'guard'->>'is_transaction'='false') con_guard_false,
        count(*) filter (where metadata ? 'guard') con_algun_guard, count(*) total from raw_events`);

await q('compras huerfanas: mismo dia con transacciones exitosas?', `
 select re.created_at::date dia, count(*) huerfanas,
  (select count(*) from transactions t where t.created_at::date = re.created_at::date and t.source='ai') tx_ai_ese_dia
 from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id)
  and re.raw_content ~* 'compraste' group by 1 order by 1 desc limit 8`);
await c.end();
