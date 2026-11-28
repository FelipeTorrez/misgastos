import { describe, it, expect, beforeEach, vi } from "vitest";

const store: Record<string, any[]> = { raw_events: [], transactions: [], categories: [], rules: [] };
let updateError: { message: string } | null = null;

function resetStore() {
  store.raw_events = [];
  store.transactions = [];
  store.rules = [];
  store.categories = [{ id: "cat-otros", slug: "otros" }, { id: "cat-super", slug: "alimentacion" }];
  updateError = null;
}

function query(table: string) {
  let filters: ((r: any) => boolean)[] = [];
  let inserting: any = null;
  let updating: any = null;
  const matches = (r: any) => filters.every(fn => fn(r));
  const api: any = {
    select: () => api,
    insert: (row: any) => { inserting = row; return api; },
    update: (patch: any) => { updating = patch; return api; },
    eq: (c: string, v: any) => { filters.push((r: any) => r[c] === v); return api; },
    is: () => api, not: () => api, gte: () => api, lt: () => api,
    or: () => api, order: () => api, limit: () => api, range: () => api,
    single: async () => {
      if (inserting) {
        const row = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...inserting };
        // La fila guardada es una copia: como en Supabase real, lo que el
        // handler muta en memoria no se refleja en el store sin un UPDATE.
        store[table].push({ ...row });
        inserting = null;
        return { data: row, error: null };
      }
      const found = store[table].find(matches) ?? null;
      return { data: found, error: null };
    },
    then: (resolve: any) => {
      if (updating) {
        if (updateError) {
          // Simula la rama en que supabase-js resuelve con error (no lanza).
          updating = null;
          resolve({ data: null, error: updateError });
          return;
        }
        // Los tests verifican el metadata persistido del raw_event.
        const rows = store[table].filter(matches);
        for (const row of rows) Object.assign(row, updating);
        updating = null;
        resolve({ data: rows, error: null });
        return;
      }
      resolve({ data: store[table].filter(matches), error: null });
    },
  };
  return api;
}

const { classifyMock } = vi.hoisted(() => ({ classifyMock: vi.fn() }));

vi.mock("../src/lib/supabase.js", () => ({ supabase: { from: (t: string) => query(t) }, getUserId: () => "user-test", isMockMode: false }));
vi.mock("../src/ai/providers/AIProvider.js", () => ({
  createAIProvider: () => ({ classify: classifyMock }),
}));

import app from "../src/index.js";
import { __resetForTests } from "../src/lib/classifyCache.js";

const HAPPY_OUTPUT = {
  is_transaction: true,
  transaction_type: "expense",
  direction: "out",
  amount: 0,
  currency: "CLP",
  merchant: "Uber",
  counterparty: null,
  category: "alimentacion",
  date: "2026-11-28",
  account_hint: null,
  payment_method: "credit_card",
  installment: null,
  is_recurring_candidate: false,
  is_transfer_candidate: false,
  confidence: 0.95,
  needs_review: false,
  reason: "Compra con tarjeta → gasto",
};

beforeEach(() => {
  resetStore();
  __resetForTests();
  classifyMock.mockReset();
  classifyMock.mockImplementation(async () => {
    throw new Error("groq timeout");
  });
});

describe("Ingesta — falla la IA y la compra no desaparece", () => {
  it("provider que lanza: guarda pending_review con monto del parser y ai_error en el raw_event", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/v1/ingestion/notification",
      payload: {
        raw_content: "Compraste $2.490 en MERPAGO PRODUCTOSSANC",
        sender: "cl.bancochile",
        subject: "Compra",
        external_id: "notif-ai-error-2490",
      },
    });
    const j = JSON.parse(res.body);
    expect([200, 201]).toContain(res.statusCode);
    expect(j.transaction).not.toBeNull();
    expect(j.transaction.amount).toBe(2490);
    expect(j.transaction.status).toBe("pending_review");
    expect(j.transaction.source).toBe("fallback");
    expect(j.transaction.metadata.review_reason).toBe("ai_error");
    // El motivo queda en el raw_event, tanto en la respuesta como en la fila.
    expect(j.raw_event.metadata.ai_error.reason).toBe("ai_error");
    expect(j.raw_event.metadata.ai_error.error).toContain("groq timeout");
    expect(j.raw_event.metadata.guard.reason).toBe("ai_error");
    const stored = store.raw_events[0];
    expect(stored.metadata.ai_error.reason).toBe("ai_error");
    expect(typeof stored.metadata.ai_error.at).toBe("string");
    // La compra quedó vinculada a su raw_event: deja de ser invisible.
    expect(j.transaction.raw_event_id).toBe(stored.id);
  });

  it("sin monto: transaction null, pero el raw_event deja metadata.ai_error", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/v1/ingestion/notification",
      payload: {
        raw_content: "Hola, tu resumen mensual sin consumo",
        sender: "cl.bancochile",
        external_id: "notif-ai-error-nomonto",
      },
    });
    const j = JSON.parse(res.body);
    expect(res.statusCode).toBe(201);
    expect(j.transaction).toBeNull();
    expect(j.classification_source).toBe("no_amount");
    expect(j.raw_event.metadata.ai_error).toBeTruthy();
    expect(j.raw_event.metadata.ai_error.reason).toBe("no_amount");
    expect(store.raw_events[0].metadata.ai_error.reason).toBe("no_amount");
  });

  it("la escritura de metadata persiste y se ve en una lectura posterior del raw_event", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/v1/ingestion/notification",
      payload: {
        raw_content: "Hola, tu resumen mensual sin consumo",
        sender: "cl.bancochile",
        external_id: "notif-metadata-ok",
      },
    });
    expect(res.statusCode).toBe(201);
    // La fila guardada (no solo la copia en memoria de la respuesta) tiene el motivo.
    expect(store.raw_events[0].metadata.ai_error.reason).toBe("no_amount");

    const list = await app.inject({ method: "GET", url: "/v1/raw-events" });
    expect(list.statusCode).toBe(200);
    const rows = JSON.parse(list.body);
    const saved = rows.find((r: any) => r.external_id === "notif-metadata-ok");
    expect(saved).toBeTruthy();
    expect(saved.metadata.ai_error.reason).toBe("no_amount");
  });

  it("si el update de metadata falla (RLS), la ingesta no rompe y el log deja rastro", async () => {
    updateError = { message: "rls denied" };
    const errorSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const res = await app.inject({
        method: "POST",
        url: "/v1/ingestion/notification",
        payload: {
          raw_content: "Hola, tu resumen mensual sin consumo",
          sender: "cl.bancochile",
          external_id: "notif-metadata-rls",
        },
      });
      const j = JSON.parse(res.body);
      // La ingesta responde igual: un fallo de auditoría no la tumba.
      expect(res.statusCode).toBe(201);
      expect(j.transaction).toBeNull();
      expect(j.classification_source).toBe("no_amount");
      // El stub resolvió { error } sin lanzar: nada se persistió...
      expect(store.raw_events[0].metadata.ai_error).toBeUndefined();
      // ...pero el fallo quedó en el log en vez de perderse en silencio.
      expect(errorSpy).toHaveBeenCalledWith("raw_events metadata:", "rls denied");
    } finally {
      errorSpy.mockRestore();
    }
  });

  it("camino feliz: la transacción se crea y no se escribe metadata.ai_error", async () => {
    classifyMock.mockImplementationOnce(async (input: any) => ({ ...HAPPY_OUTPUT, amount: input?.parser_hints?.amount ?? 0 }));
    const res = await app.inject({
      method: "POST",
      url: "/v1/ingestion/notification",
      payload: {
        raw_content: "Compraste $2.490 en Uber",
        sender: "cl.bancochile",
        subject: "Compra",
        external_id: "notif-ai-ok-2490",
      },
    });
    const j = JSON.parse(res.body);
    expect(res.statusCode).toBe(201);
    expect(j.transaction).not.toBeNull();
    expect(j.transaction.amount).toBe(2490);
    expect(j.raw_event.metadata.ai_error).toBeUndefined();
    expect(store.raw_events[0].metadata.ai_error).toBeUndefined();
  });
});
