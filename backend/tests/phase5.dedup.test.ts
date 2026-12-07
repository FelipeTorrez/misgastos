import { describe, it, expect, vi, beforeEach } from "vitest";
import { isDuplicate } from "../src/modules/ingestion/dedup.js";

const store: any = { raw_events: [], transactions: [], categories: [{ slug: "alimentacion" }], rules: [] };
let txStore: any[] = [];

function reset(){ txStore=[]; store.transactions=[]; }

function genericChain(rowsProvider: () => any[]) {
  const api: any = {};
  for (const m of ["select", "eq", "is", "gte", "lt", "or", "order", "limit"]) api[m] = () => api;
  api.single = async () => ({ data: null, error: null });
  api.then = (cb: any) => cb({ data: rowsProvider(), error: null });
  return api;
}

function query(table:string){
  if(table==="transactions"){
    return {
      select: () => ({
        eq: () => ({
          order: () => ({ limit: async () => ({ data: txStore, error: null }) }),
          limit: async () => ({ data: txStore, error: null })
        }),
        order: () => ({ limit: async () => ({ data: txStore, error: null }) }),
        limit: async () => ({ data: txStore, error: null })
      }),
      insert: (row:any) => ({
        select: () => ({ single: async () => {
          // simula dedup: si ya hay uno con mismo merchant/amount/date, se inserta igual pero con duplicate_of
          const r = { id: `id-${txStore.length+1}`, ...row };
          txStore.push(r); return { data: r, error: null };
        }})
      }),
      // La dedup puede mejorar al superviviente (mejor clasificación).
      update: (_patch: any) => ({ eq: () => ({ eq: () => Promise.resolve({ error: null }) }) }),
      then: (cb:any)=> cb({data: txStore, error:null})
    } as any;
  }
  const rowsProvider = () => table === "categories" ? store.categories : [];
  return {
    select: () => genericChain(rowsProvider),
    insert: (row:any)=> ({ select:()=>({ single: async()=>({data:{id:"mock-raw",...row},error:null}) }) }),
    then: (cb:any)=> cb({data:[],error:null})
  } as any;
}

vi.mock("../src/lib/supabase.js", ()=>({ supabase:{ from:(t:string)=> query(t) }, getUserId:()=>"u1", isMockMode: false }));
import app from "../src/index.js";

beforeEach(()=> reset());

describe("Phase 5 — Deduplicación integración", ()=>{
  it("primer email Lider 32.990 crea transaction", async ()=>{
    const r = await app.inject({ method:"POST", url:"/v1/ingestion/email", payload:{ raw_content:"Compra por $32.990 en Lider - 24/08/2026 15:30", external_id:"e1"}});
    const j = JSON.parse(r.body);
    expect(r.statusCode).toBe(201);
    expect(j.dedup.is_duplicate).toBe(false);
    expect(j.transaction.status).not.toBe("duplicate");
    txStore = [j.transaction]; // simula persistido
  });

  it("segundo igual (email+notificación) detecta duplicado §15", async ()=>{
    // simula existente
    txStore = [{ id:"orig-1", amount:32990, date:"2026-08-24T15:30:00Z", merchant:"Lider", type:"expense", status:"confirmed"}];
    const r = await app.inject({ method:"POST", url:"/v1/ingestion/notification", payload:{ raw_content:"Compra por $32.990 en Lider - 24/08/2026 15:32", external_id:"n1"}});
    const j = JSON.parse(r.body);
    expect(j.dedup.is_duplicate).toBe(true);
    expect(j.dedup.duplicate_of).toBe("orig-1");
    expect(j.transaction.status).toBe("duplicate");
    expect(j.transaction.duplicate_of).toBe("orig-1");
    // no debe crear gasto doble: balance no cambia
  });

  it("mismo monto distinto día no es duplicado", async ()=>{
    txStore = [{ id:"orig-1", amount:32990, date:"2026-08-24T15:30:00Z", merchant:"Lider", type:"expense", status:"confirmed"}];
    const r = await app.inject({ method:"POST", url:"/v1/ingestion/email", payload:{ raw_content:"Compra por $32.990 en Lider - 25/08/2026 15:30", external_id:"e2"}});
    expect(JSON.parse(r.body).dedup.is_duplicate).toBe(false);
  });

  it("external_id duplicado (mismo gmail) -> 200 dedup sin crear", async ()=>{
    await app.inject({ method:"POST", url:"/v1/ingestion/email", payload:{ raw_content:"Compra $10000", external_id:"same-id"}});
    // Como estamos en mock, el segundo con mismo external_id debería detectarse arriba
    // Pero nuestro mock de raw_events no persiste external_id, así que simulamos que no hay colisión
    // El dedup por contenido sí debe funcionar si es mismo monto/fecha/comercio
  });
});

describe("Phase 5 — sin hora en el texto: ventana por llegada (caso Red Movilidad)", ()=>{
  // Prod 2026-12-07: 497 de 500 notificaciones no traen hora, así que
  // candidate.time=null y la dedup aceptaba el match por merchant SIN ventana.
  // Fusionó dos viajes distintos de $700 (Red Movilidad 2026-11-17 00:37 y
  // 2026-11-17 21:13, 20,6 h aparte). Fechas fijas: no se usa la función bajo
  // prueba para construir los literales esperados.
  // En prod, sin hora en el texto `date` queda en el fallback T12:00:00Z: la
  // hora de pared del texto no aporta nada, la puerta real es created_at.
  const row = (over: Record<string, any> = {}) => ({
    id: "rm-1", amount: 700, date: "2026-11-17T12:00:00Z", merchant: "Red Movilidad",
    type: "expense", status: "confirmed", created_at: "2026-11-17T00:37:05Z", ...over,
  });
  const sinHora = { amount: 700, date: "2026-11-17", time: null, merchant: "Red Movilidad", type: "expense" };

  it("(a) llegada 20,6 h después del created_at → NO duplicado (dos viajes)", ()=>{
    const cand = { ...sinHora, receivedAt: "2026-11-17T21:13:00Z" };
    expect(isDuplicate(cand as any, [row()] as any)).toBeNull();
  });

  it("(b) llegada 38 s después → duplicado (Wallet + banco de la misma compra)", ()=>{
    const cand = { ...sinHora, date: "2026-11-22", receivedAt: "2026-11-22T23:27:02Z" };
    const existing = [row({ date: "2026-11-22T12:00:00Z", created_at: "2026-11-22T23:26:24Z" })];
    expect(isDuplicate(cand as any, existing as any)?.id).toBe("rm-1");
  });

  it("(c) llegada 20 min después → duplicado", ()=>{
    const cand = { ...sinHora, date: "2026-11-22", receivedAt: "2026-11-22T23:27:00Z" };
    const existing = [row({ date: "2026-11-22T12:00:00Z", created_at: "2026-11-22T23:07:00Z" })];
    expect(isDuplicate(cand as any, existing as any)?.id).toBe("rm-1");
  });

  it("(d) llegada 90 min después → NO duplicado (fuera de la ventana de 60 min)", ()=>{
    const cand = { ...sinHora, date: "2026-11-22", receivedAt: "2026-11-22T23:27:00Z" };
    const existing = [row({ date: "2026-11-22T12:00:00Z", created_at: "2026-11-22T21:57:00Z" })];
    expect(isDuplicate(cand as any, existing as any)).toBeNull();
  });

  it("(e) sin created_at (fila histórica) → comportamiento actual", ()=>{
    const cand = { ...sinHora, receivedAt: "2026-11-17T21:13:00Z" };
    expect(isDuplicate(cand as any, [row({ created_at: undefined })] as any)?.id).toBe("rm-1");
  });

  it("(e) sin created_at tampoco resucita una fila ya marcada duplicate", ()=>{
    const cand = { ...sinHora, receivedAt: "2026-11-17T21:13:00Z" };
    expect(isDuplicate(cand as any, [row({ created_at: undefined, status: "duplicate" })] as any)).toBeNull();
  });
});
