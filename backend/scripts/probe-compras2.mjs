// Sonda SOLO LECTURA: huerfanos tipo compra, distribuidos por semana, sin datos de prueba
import fs from 'node:fs';
import pg from 'pg';
const env = fs.readFileSync('C:/repos/MisGastos/backend/.env', 'utf8');
const get = k => (env.match(new RegExp('^' + k + '=(.*)$', 'm')) || [])[1]?.trim().replace(/^["']|["']$/g, '');
const c = new pg.Client({ connectionString: get('DATABASE_URL'), ssl: { rejectUnauthorized: false } });
await c.connect();
const q = async (l, s) => { const r = await c.query(s); console.log('\n## ' + l); r.rows.forEach(x => console.log(JSON.stringify(x))); return r.rows; };

await q('todos los huerfanos por semana', `select to_char(date_trunc('week', received_at),'YYYY-MM-DD') sem, count(*) n
  from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id) group by 1 order by 1 desc limit 8`);

await q('huerfanos tipo COMPRA por semana (sin datos de prueba)', `select to_char(date_trunc('week', received_at),'YYYY-MM-DD') sem, count(*) n,
   sum(replace((regexp_match(raw_content,'\\$\\s?([0-9]{1,3}(?:\\.[0-9]{3})+|[0-9]{3,7})'))[1],'.','')::bigint) monto
  from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id)
   and raw_content ~* 'compraste|compra por|realizaste una compra'
   and raw_content !~* 'test visible'
  group by 1 order by 1 desc limit 8`);

await q('total real a recuperar (sin test visible)', `select count(*) n, sum(replace((regexp_match(raw_content,'\\$\\s?([0-9]{1,3}(?:\\.[0-9]{3})+|[0-9]{3,7})'))[1],'.','')::bigint) monto
  from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id)
   and raw_content ~* 'compraste|compra por|realizaste una compra' and raw_content !~* 'test visible'`);

await q('de esos, cuantos ya tienen equivalente por monto±2d (vinculo faltante)', `select count(*) con_equivalente from raw_events re
  where not exists (select 1 from transactions t where t.raw_event_id = re.id)
   and raw_content ~* 'compraste|compra por|realizaste una compra' and raw_content !~* 'test visible'
   and exists (select 1 from transactions t2 where t2.amount::text = replace((regexp_match(re.raw_content,'\\$\\s?([0-9]{1,3}(?:\\.[0-9]{3})+|[0-9]{3,7})'))[1],'.','')
        and t2.date::date between re.received_at::date - 2 and re.received_at::date + 2)`);

await q('huerfanos creados en los ultimos 7 dias', `select count(*) n from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id)
  and re.created_at > now() - interval '7 days'`);

await q('de los ultimos 7 dias, tipo compra', `select count(*) n, count(*) filter (where raw_content ~* 'compraste|compra por') compras from raw_events re
  where not exists (select 1 from transactions t where t.raw_event_id = re.id) and re.created_at > now() - interval '7 days'`);

await q('impacto en el ciclo en curso (20 oct - 19 nov)', `select count(*) n, sum(replace((regexp_match(raw_content,'\\$\\s?([0-9]{1,3}(?:\\.[0-9]{3})+|[0-9]{3,7})'))[1],'.','')::bigint) monto
  from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id)
   and raw_content ~* 'compraste|compra por' and raw_content !~* 'test visible'
   and re.received_at >= '2026-10-20' and re.received_at < '2026-11-20'`);

await q('guard de los huerfanos de compra', `select coalesce(metadata->'guard'->>'is_transaction','SIN GUARD') g, count(*) n from raw_events re
  where not exists (select 1 from transactions t where t.raw_event_id = re.id) and raw_content ~* 'compraste|compra por' group by 1`);

await q('metadata de un huerfano reciente (que guardo la ingesta)', `select jsonb_pretty(metadata) meta from raw_events re
  where not exists (select 1 from transactions t where t.raw_event_id = re.id) and raw_content ~* 'compraste' order by received_at desc limit 1`);
await c.end();
