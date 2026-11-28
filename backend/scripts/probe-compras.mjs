// Sonda SOLO LECTURA: los 81 huerfanos tipo compra, cruzados contra transactions por monto
import fs from 'node:fs';
import pg from 'pg';
const env = fs.readFileSync('C:/repos/MisGastos/backend/.env', 'utf8');
const get = k => (env.match(new RegExp('^' + k + '=(.*)$', 'm')) || [])[1]?.trim().replace(/^["']|["']$/g, '');
const c = new pg.Client({ connectionString: get('DATABASE_URL'), ssl: { rejectUnauthorized: false } });
await c.connect();
const rows = (await c.query(`
  select re.id, re.received_at::date f, re.sender,
    (regexp_match(re.raw_content, '\\$\\s?([0-9]{1,3}(?:\\.[0-9]{3})+|[0-9]{3,7})'))[1] monto_txt,
    left(regexp_replace(re.raw_content,'\\s+',' ','g'), 150) txt
  from raw_events re
  where not exists (select 1 from transactions t where t.raw_event_id = re.id)
    and re.raw_content ~* 'compraste|compra por|realizaste una compra'
  order by re.received_at desc`)).rows;
console.log('candidatos:', rows.length);
let reales = 0, sumReal = 0, yaExiste = 0, sumYa = 0;
const detalle = [];
for (const r of rows) {
  const monto = r.monto_txt ? Number(r.monto_txt.replace(/\./g, '')) : null;
  if (!monto || monto < 100) { detalle.push(['SIN MONTO', r.f, r.txt.slice(0, 90)]); continue; }
  const tr = (await c.query(`select id, merchant, date::date d, status from transactions
     where amount = $1 and date::date between $2::date - 2 and $2::date + 2 limit 3`, [monto, r.f])).rows;
  if (tr.length) { yaExiste++; sumYa += monto; detalle.push(['YA EXISTE', r.f, `${monto} ${r.txt.slice(0, 80)} -> ${tr.map(t => t.merchant + '/' + t.status).join(',')}`]); }
  else { reales++; sumReal += monto; detalle.push(['FALTA', r.f, `${monto} ${r.txt.slice(0, 110)}`]); }
}
console.log(`\n>>> con transaccion equivalente por monto (±2 dias): ${yaExiste} (${sumYa.toLocaleString('es-CL')}) -- solo falta el vinculo`);
console.log(`>>> SIN transaccion equivalente (plata que no aparece): ${reales} ($${sumReal.toLocaleString('es-CL')})`);
console.log('\n--- detalle (primeros 40) ---');
for (const d of detalle.slice(0, 40)) console.log(d.join(' | '));
await c.end();
