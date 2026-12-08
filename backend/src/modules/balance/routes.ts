import { FastifyInstance } from "fastify";
import { supabase, getUserId, isMockMode } from "../../lib/supabase.js";
import { mockStore } from "../../lib/mockStore.js";
import { SYSTEM_CATEGORIES } from "../categories/routes.js";
import { rangeDays, monthBounds, currentMonthLocal } from "../../lib/dateRange.js";
import { BalanceQuery } from "../../lib/queryDates.js";

export async function balanceRoutes(app: FastifyInstance) {
  app.get("/v1/balance", async (req: any, reply: any) => {
    const parsed = BalanceQuery.safeParse(req.query ?? {});
    if (!parsed.success) return reply.status(400).send(parsed.error.flatten());
    const userId = getUserId(req);
    const { month, from, to } = parsed.data;
    // Sin month/from/to: default al mes en curso (reloj local, no UTC).
    // from/to tienen prioridad sobre month.
    const effMonth = month ?? currentMonthLocal();
    let rows: any[];
    let rawForByCat: any[] = [];
    if (isMockMode) {
      let list = mockStore.transactions.filter(t => t.user_id === userId && t.status !== "duplicate" && t.status !== "ignored");
      if (from || to) {
        list = list.filter(t => {
          if (typeof t.date !== "string") return false;
          const d = t.date.slice(0, 10);
          if (from && d < from) return false;
          if (to && d > to) return false;
          return true;
        });
      } else list = list.filter(t => typeof t.date === "string" && t.date.startsWith(effMonth));
      rows = list.map(t => ({ amount: t.amount, type: t.type, date: t.date }));
      rawForByCat = list;
    } else {
      let q = supabase.from("transactions").select("amount, type, date, status, category_id").eq("user_id", userId);
      if (from || to) {
        if (from) q = q.gte("date", from);
        if (to) {
          const toExcl = new Date(new Date(`${to}T00:00:00Z`).getTime() + 86400000).toISOString().slice(0, 10);
          q = q.lt("date", toExcl);
        }
      } else {
        const { start, endExcl: end } = monthBounds(effMonth);
        q = q.gte("date", start).lt("date", end);
      }
      const { data, error } = await q;
      if (error) return reply.status(503).send({ error: error.message, code: "db_unavailable" });
      const filtered = ((data ?? []) as any[]).filter(t => t.status !== "duplicate" && t.status !== "ignored");
      rows = filtered.map(t => ({ amount: t.amount, type: t.type, date: t.date }));
      rawForByCat = filtered;
    }
    let income = 0, expense = 0;
    for (const t of rows) {
      if (t.type === "income") income += t.amount;
      else if (t.type === "expense") expense += t.amount;
      // transfer no cuenta para balance global (ADR-002)
    }
    const balance = income - expense;
    // evolución semanal: solo en modo mes (S1-S5 es semanal-mensual, no aplica a un rango arbitrario)
    let weekly: any[] = [];
    if (!from && !to && rows.length) {
      const weeks: Record<string, {income:number, expense:number}> = {};
      for (const t of rows) {
        const d = new Date(t.date);
        const w = `S${Math.ceil(d.getUTCDate()/7)}`;
        if (!weeks[w]) weeks[w] = { income:0, expense:0 };
        if (t.type==="income") weeks[w].income += t.amount;
        else if (t.type==="expense") weeks[w].expense += t.amount;
      }
      weekly = Object.entries(weeks).map(([week, v]) => ({ week, ...v, balance: v.income - v.expense }));
    }
    // --- by_category: solo las categorías con gasto en el periodo ---
    // spent por categoría (solo expense, requiere category_id)
    const spentByCat: Record<string, number> = {};
    for (const t of rawForByCat as any[]) {
      if (t.type === "expense" && t.category_id) {
        spentByCat[t.category_id] = (spentByCat[t.category_id] ?? 0) + t.amount;
      }
    }
    // Nombres/slugs: sistema + categorías del usuario (una sola lectura a `categories`).
    // El presupuesto por categoría NO se calcula aquí: ninguna pantalla lo consume y
    // costaba queries extra a `budgets` en cada llamada (ver HANDOFF).
    const catMap = new Map<string, { id: string; name: string; slug: string }>(
      SYSTEM_CATEGORIES.map(c => [c.id, { id: c.id, name: c.name, slug: c.slug }])
    );
    if (!isMockMode) {
      const { data: cats } = await supabase.from("categories").select("id, name, slug").or(`user_id.is.null,user_id.eq.${userId}`);
      if (cats) {
        for (const c of cats as any[]) catMap.set(c.id, { id: c.id, name: c.name, slug: c.slug });
      }
    }
    const by_category = Object.keys(spentByCat).map(id => {
      const cat = catMap.get(id);
      const spent = spentByCat[id] ?? 0;
      const pct = expense ? Math.round((spent / expense) * 100) : 0;
      return {
        category_id: id,
        slug: cat?.slug ?? "otros",
        name: cat?.name ?? id,
        spent,
        pct,
      };
    }).sort((a, b) => b.spent - a.spent);
    const range = from && to ? { from, to, days: rangeDays(from, to) } : null;
    return { income, expense, balance, weekly, by_category, range };
  });
}
