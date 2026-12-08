import { describe, it, expect, vi, beforeEach } from "vitest";
import Fastify from "fastify";

const { db } = vi.hoisted(() => {
  return { db: { transactions: [] as any[], budgets: [] as any[], error: null as any, reads: {} as Record<string, number> } };
});

function makeTable(tables: any, tname: string) {
  tables.reads[tname] = (tables.reads[tname] ?? 0) + 1;
  const state: any = { filters: [], limit: null, order: null, single: false };
  const apply = () => {
    let rows = [...(tables[tname] ?? [])];
    for (const f of state.filters) {
      if (f.op === "gte") rows = rows.filter(r => (r[f.field] ?? "") >= f.val);
      else if (f.op === "lt") rows = rows.filter(r => (r[f.field] ?? "") < f.val);
      else if (f.op === "eq") rows = rows.filter(r => r[f.field] === f.val);
    }
    if (state.limit) rows = rows.slice(0, state.limit);
    return rows;
  };
  const b: any = {
    eq: (f: string, v: any) => { state.filters.push({ op: "eq", field: f, val: v }); return b; },
    gte: (f: string, v: any) => { state.filters.push({ op: "gte", field: f, val: v }); return b; },
    lt: (f: string, v: any) => { state.filters.push({ op: "lt", field: f, val: v }); return b; },
    or: (_c: string) => b,
    limit: (n: number) => { state.limit = n; return b; },
    order: (f: string, o: any) => { state.order = { f, o }; return b; },
    select: (_c: string) => b,
    single: () => {
      const rows = apply();
      return { data: rows[0] ?? null, error: null };
    },
    then: (cb: any) => cb(db.error && tname === "transactions" ? { data: null, error: db.error } : { data: apply(), error: null }),
  };
  return b;
}

vi.mock("../../lib/supabase.js", () => ({
  supabase: { from: (t: string) => makeTable(db, t) },
  getUserId: () => "u1",
  isMockMode: false,
}));

import { balanceRoutes } from "./routes.js";

beforeEach(() => {
  db.transactions.length = 0;
  db.budgets.length = 0;
  db.error = null;
  db.reads = {};
});

describe("GET /v1/balance — error DB", () => {
  it("devuelve 503 con code db_unavailable cuando Supabase falla", async () => {
    db.error = { message: "db down" };
    const app = Fastify();
    await app.register(balanceRoutes);
    const res = await app.inject({ method: "GET", url: "/v1/balance?month=2026-03" });
    expect(res.statusCode).toBe(503);
    expect(res.json()).toMatchObject({ error: "db down", code: "db_unavailable" });
  });

  it("devuelve 200 con balance cuando Supabase responde", async () => {
    db.transactions = [
      { user_id: "u1", amount: 1000, type: "expense", date: "2026-03-10", status: "confirmed", category_id: null },
    ];
    const app = Fastify();
    await app.register(balanceRoutes);
    const res = await app.inject({ method: "GET", url: "/v1/balance?month=2026-03" });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toMatchObject({ expense: 1000, balance: -1000 });
  });
});

const ALIMENTACION = "00000000-0000-0000-0000-000000000001";
const TRANSPORTE = "00000000-0000-0000-0000-000000000002";
const SERVICIOS = "00000000-0000-0000-0000-000000000005";

describe("GET /v1/balance — by_category sin presupuestos", () => {
  it("trae solo categorías con gasto, con claves {category_id, slug, name, spent, pct}", async () => {
    db.transactions = [
      { user_id: "u1", amount: 6000, type: "expense", date: "2026-03-10", status: "confirmed", category_id: ALIMENTACION },
      { user_id: "u1", amount: 4000, type: "expense", date: "2026-03-11", status: "confirmed", category_id: TRANSPORTE },
      { user_id: "u1", amount: 900000, type: "income", date: "2026-03-01", status: "confirmed", category_id: null },
    ];
    const app = Fastify();
    await app.register(balanceRoutes);
    const res = await app.inject({ method: "GET", url: "/v1/balance?month=2026-03" });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.by_category).toHaveLength(2);
    expect(body.by_category[0]).toEqual({
      category_id: ALIMENTACION,
      slug: "alimentacion",
      name: "Alimentación",
      spent: 6000,
      pct: 60,
    });
    expect(body.by_category[1]).toEqual({
      category_id: TRANSPORTE,
      slug: "transporte",
      name: "Transporte",
      spent: 4000,
      pct: 40,
    });
    const sumSpent = body.by_category.reduce((acc: number, c: any) => acc + c.spent, 0);
    expect(sumSpent).toBe(body.expense);
  });

  it("un presupuesto sembrado no agrega categorías sin gasto ni provoca lecturas a budgets", async () => {
    db.transactions = [
      { user_id: "u1", amount: 5000, type: "expense", date: "2026-03-10", status: "confirmed", category_id: ALIMENTACION },
    ];
    db.budgets = [
      { user_id: "u1", amount: 20000, month: "2026-03-01", category_id: SERVICIOS, period: "monthly" },
      { user_id: "u1", amount: 15000, month: "2026-03-01", category_id: ALIMENTACION, period: "monthly" },
    ];
    const app = Fastify();
    await app.register(balanceRoutes);
    const res = await app.inject({ method: "GET", url: "/v1/balance?month=2026-03" });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.by_category.map((c: any) => c.category_id)).toEqual([ALIMENTACION]);
    expect(body.by_category[0]).not.toHaveProperty("budget");
    expect(body.by_category[0]).not.toHaveProperty("budget_pct");
    expect(db.reads.budgets ?? 0).toBe(0);
  });

  it("en modo rango tampoco lee budgets y mantiene Σ spent == expense", async () => {
    db.transactions = [
      { user_id: "u1", amount: 7000, type: "expense", date: "2026-11-25", status: "confirmed", category_id: ALIMENTACION },
      { user_id: "u1", amount: 3000, type: "expense", date: "2026-12-05", status: "confirmed", category_id: TRANSPORTE },
    ];
    db.budgets = [
      { user_id: "u1", amount: 30000, month: "2026-11-20", category_id: SERVICIOS, period: "cycle" },
    ];
    const app = Fastify();
    await app.register(balanceRoutes);
    const res = await app.inject({ method: "GET", url: "/v1/balance?from=2026-11-20&to=2026-12-20" });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.by_category.map((c: any) => c.category_id).sort()).toEqual([ALIMENTACION, TRANSPORTE].sort());
    expect(body.by_category.reduce((acc: number, c: any) => acc + c.spent, 0)).toBe(body.expense);
    expect(db.reads.budgets ?? 0).toBe(0);
  });
});
