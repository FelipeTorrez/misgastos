// Cifras finales para el reporte: ciclo vigente 20-nov -> 19-dic
import fs from 'node:fs';
import pg from 'pg';
const env = fs.readFileSync('C:/repos/MisGastos/backend/.env', 'utf8');
const get = k => (env.match(new RegExp('^' + k + '=(.*)$', 'm')) || [])[1]?.trim().replace(/^["']|["']$/g, '');
const c = new pg.Client({ connectionString: get('DATABASE_URL'), ssl: { rejectUnauthorized: false } });
await c.connect();
const q = async (l, s) => { const r = await c.query(s); console.log('\n## ' + l); r.rows.forEach(x => console.log(JSON.stringify(x))); return r.rows; };
const F = `'2026-11-20'`, T = `'2026-12-20'`;

await q('ciclo vigente: gasto mostrado', `select count(*) n, sum(amount) total from transactions
  where type='expense' and status not in ('duplicate','ignored') and date >= ${F} and date < ${T}`);

await q('ciclo vigente: compras huerfanas', `select count(*) n, sum(replace((regexp_match(raw_content,'\\$\\s?([0-9]{1,3}(?:\\.[0-9]{3})+|[0-9]{3,7})'))[1],'.','')::bigint) monto
  from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id)
   and raw_content ~* 'compraste|compra por' and raw_content !~* 'test visible'
   and received_at >= ${F} and received_at < ${T}`);

await q('huerfanas totales por mes', `select to_char(date_trunc('month', received_at),'YYYY-MM') mes, count(*) n,
   sum(replace((regexp_match(raw_content,'\\$\\s?([0-9]{1,3}(?:\\.[0-9]{3})+|[0-9]{3,7})'))[1],'.','')::bigint) monto
  from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id)
   and raw_content ~* 'compraste|compra por' and raw_content !~* 'test visible' group by 1 order by 1`);

await q('duplicados legacy <=2s dentro del ciclo vigente', `select count(*) grupos, sum(a.amount) doble from transactions a join transactions b
  on a.id < b.id and a.amount = b.amount and a.date::date = b.date::date
  and abs(extract(epoch from (b.created_at - a.created_at))) <= 2
  where a.status not in ('duplicate','ignored') and b.status not in ('duplicate','ignored')
  and a.date >= ${F} and a.date < ${T}`);

await q('duplicados legacy <=2s total', `select count(*) grupos, sum(a.amount) doble from transactions a join transactions b
  on a.id < b.id and a.amount = b.amount and a.date::date = b.date::date
  and abs(extract(epoch from (b.created_at - a.created_at))) <= 2
  where a.status not in ('duplicate','ignored') and b.status not in ('duplicate','ignored')`);

await q('pendientes en la cola hoy', `select count(*) pendientes from raw_events re where not exists (select 1 from transactions t where t.raw_event_id = re.id)
  and coalesce(metadata->'guard'->>'is_transaction','') <> 'false'`);
await c.end();
