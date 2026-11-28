import { describe, it, expect, afterEach } from "vitest";
import { GroqProvider, DEFAULT_GROQ_MODEL } from "./GroqProvider.js";
import { AgentOutputSchema } from "./AIProvider.js";

const _origFetch = globalThis.fetch;

afterEach(() => {
  (globalThis as any).fetch = _origFetch;
  delete (process.env as any).GROQ_API_KEY;
  delete (process.env as any).GROQ_MODEL;
});

function validLLMContent() {
  return JSON.stringify({
    is_transaction: true, transaction_type: "expense", direction: "out",
    amount: 32990, currency: "CLP", merchant: "Lider", counterparty: null,
    category: "alimentacion", date: "2026-08-24", account_hint: null,
    payment_method: "credit_card", installment: null,
    is_recurring_candidate: false, is_transfer_candidate: false,
    confidence: 0.92, needs_review: false, reason: "Compra con tarjeta → gasto",
  });
}

const baseInput = {
  normalized_text: "compra lider 32990",
  parser_hints: { amount: 32990, merchant_guess: "Lider" },
  categories: ["alimentacion", "otros"], user_rules: [], locale: "es-CL",
};

describe("Phase 4 — AI Agent #1 (Groq) mock", () => {
  it("mock Lider -> alimentacion", async () => {
    const p = new GroqProvider();
    const out = await (p as any).mock({ normalized_text: "compra lider", parser_hints: { amount: 32990, merchant_guess: "Lider" }, categories: ["alimentacion","otros"], user_rules: [], locale: "es-CL" }, "test");
    expect(out.category).toBe("alimentacion");
    expect(AgentOutputSchema.safeParse(out).success).toBe(true);
  });
  it("mock Spotify -> suscripciones + recurring", async () => {
    const p = new GroqProvider();
    const out = await (p as any).mock({ normalized_text: "spotify", parser_hints: { amount: 7490, merchant_guess: "Spotify" }, categories: ["suscripciones","otros"], user_rules: [], locale: "es-CL" }, "test");
    expect(out.category).toBe("suscripciones");
    expect(out.is_recurring_candidate).toBe(true);
  });
  it("regla usuario prioriza: Spotify -> Entretenimiento", async () => {
    const p = new GroqProvider();
    const out = await (p as any).mock({ normalized_text: "spotify", parser_hints: { amount: 7490, merchant_guess: "Spotify" }, categories: ["suscripciones","entretenimiento"], user_rules: [{ merchant: "spotify", preferred_category: "entretenimiento" }], locale: "es-CL" }, "test");
    expect(out.category).toBe("entretenimiento");
  });
  it("sin amount -> needs_review", async () => {
    const p = new GroqProvider();
    const out = await (p as any).mock({ normalized_text: "hola", parser_hints: {}, categories: ["otros"], user_rules: [], locale: "es-CL" }, "test");
    expect(out.needs_review).toBe(true);
    expect(out.confidence).toBe(0.5);
  });
  it("schema validado — transferencia genérica", async () => {
    const p = new GroqProvider();
    const out = await (p as any).mock({ normalized_text: "transferencia", parser_hints: { amount: 250000, merchant_guess: "Transferencia" }, categories: ["otros"], user_rules: [], locale: "es-CL" }, "test");
    const parsed = AgentOutputSchema.safeParse(out);
    expect(parsed.success).toBe(true);
    // transferencia genérica sin dirección explícita → internal/transfer (neutro) o expense según mock conservador
    if (parsed.success) expect(["transfer","expense"]).toContain(parsed.data.transaction_type);
  });
  it("body incluye max_tokens<=1000", async () => {
    const bodies: any[] = [];
    (globalThis as any).fetch = async (_url: any, opts: any) => {
      bodies.push(JSON.parse(opts.body));
      return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: validLLMContent() } }] }) } as any;
    };
    const p = new GroqProvider();
    (p as any).apiKey = "test-key";
    await p.classify(baseInput as any);
    expect(bodies.length).toBeGreaterThan(0);
    expect(bodies[0].max_tokens).toBeLessThanOrEqual(1000);
  });
  it("body fija modo instruct: reasoning_effort 'none' + json_object + max_tokens 400..1000", async () => {
    const calls: Array<{ url: string; body: any }> = [];
    (globalThis as any).fetch = async (url: any, opts: any) => {
      calls.push({ url: String(url), body: JSON.parse(opts.body) });
      return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: validLLMContent() } }] }) } as any;
    };
    const p = new GroqProvider();
    (p as any).apiKey = "test-key";
    const out = await p.classify(baseInput as any);

    expect(calls.length).toBeGreaterThan(0);
    expect(calls[0].url).toContain("api.groq.com");
    const body = calls[0].body;
    // Sin reasoning_effort:'none' el thinking del modelo consume el cupo y trunca el JSON
    expect(body.reasoning_effort).toBe("none");
    expect(body.max_tokens).toBeGreaterThanOrEqual(400);
    expect(body.max_tokens).toBeLessThanOrEqual(1000);
    expect(body.response_format).toEqual({ type: "json_object" });
    expect((out as any).provider_fallback).toBeUndefined();
    expect(AgentOutputSchema.safeParse(out).success).toBe(true);
  });
  it("429 => fallback visible sin excepción (retry una vez)", async () => {
    let calls = 0;
    (globalThis as any).fetch = async () => {
      calls++;
      return { ok: false, status: 429, headers: { get: () => "0" }, text: async () => "Rate limit OTPM Limit 1000" } as any;
    };
    const p = new GroqProvider();
    (p as any).apiKey = "test-key";
    const out = await p.classify(baseInput as any);
    expect(calls).toBe(2);
    expect((out as any).provider_fallback).toMatch(/429/);
    expect(AgentOutputSchema.safeParse(out).success).toBe(true);
  });
  it("429 TPD => sin reintento y fallback groq_429_tpd", async () => {
    let calls = 0;
    (globalThis as any).fetch = async () => {
      calls++;
      return {
        ok: false,
        status: 429,
        headers: { get: () => "787" },
        text: async () => "Rate limit reached for model. tokens per day (TPD): Limit 200000, Used 198794, try again in 13m6.24s",
      } as any;
    };
    const p = new GroqProvider();
    (p as any).apiKey = "test-key";
    const out = await p.classify(baseInput as any);
    expect(calls).toBe(1);
    expect((out as any).provider_fallback).toMatch(/tpd/i);
    expect((out as any).provider_fallback).toMatch(/^groq_429_tpd:/);
    expect(AgentOutputSchema.safeParse(out).success).toBe(true);
  });
  it("429 TPM => reintenta una vez", async () => {
    let calls = 0;
    (globalThis as any).fetch = async () => {
      calls++;
      if (calls === 1) {
        return {
          ok: false,
          status: 429,
          headers: { get: () => "1" },
          text: async () => "Rate limit reached tokens per minute (TPM): Limit 1000, try again in 1s",
        } as any;
      }
      return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: validLLMContent() } }] }) } as any;
    };
    const p = new GroqProvider();
    (p as any).apiKey = "test-key";
    await p.classify(baseInput as any);
    expect(calls).toBe(2);
  });
  it("429 sin body reconocible => sin reintento y fallback groq_429", async () => {
    let calls = 0;
    (globalThis as any).fetch = async () => {
      calls++;
      return { ok: false, status: 429, headers: { get: () => null }, text: async () => "Service unavailable" } as any;
    };
    const p = new GroqProvider();
    (p as any).apiKey = "test-key";
    const out = await p.classify(baseInput as any);
    expect(calls).toBe(1);
    expect((out as any).provider_fallback).toMatch(/groq_429/);
    expect(AgentOutputSchema.safeParse(out).success).toBe(true);
  });
  it("tolerante: omite date/account_hint/installment => parsea sin fallback y conserva category", async () => {
    (globalThis as any).fetch = async () => ({
      ok: true, status: 200,
      json: async () => ({ choices: [{ message: { content: JSON.stringify({
        is_transaction: true, transaction_type: "expense", direction: "out",
        amount: 4990, currency: "CLP", merchant: "CINEMARK CHILE", counterparty: null,
        category: "entretenimiento",
        payment_method: "debit_card",
        is_recurring_candidate: false, is_transfer_candidate: false,
        confidence: 0.85, needs_review: false, reason: "Compra cine",
      }) } }] }),
    }) as any;
    const p = new GroqProvider();
    (p as any).apiKey = "test-key";
    const out = await p.classify(baseInput as any);
    expect((out as any).provider_fallback).toBeUndefined();
    expect(out.category).toBe("entretenimiento");
    expect(out.date).toBeNull();
    expect(AgentOutputSchema.safeParse(out).success).toBe(true);
  });
  it("estricto: sin category o amount inválido => fallback", async () => {
    // Sin category
    (globalThis as any).fetch = async () => ({
      ok: true, status: 200,
      json: async () => ({ choices: [{ message: { content: JSON.stringify({
        is_transaction: true, transaction_type: "expense", direction: "out",
        amount: 4990, currency: "CLP", merchant: "X", counterparty: null,
        date: null, account_hint: null, payment_method: "debit_card", installment: null,
        is_recurring_candidate: false, is_transfer_candidate: false,
        confidence: 0.8, needs_review: false, reason: "sin categoria",
      }) } }] }),
    }) as any;
    const p1 = new GroqProvider();
    (p1 as any).apiKey = "test-key";
    const out1 = await p1.classify(baseInput as any);
    expect((out1 as any).provider_fallback).toBeDefined();
    // Amount inválido
    (globalThis as any).fetch = async () => ({
      ok: true, status: 200,
      json: async () => ({ choices: [{ message: { content: JSON.stringify({
        is_transaction: true, transaction_type: "expense", direction: "out",
        amount: -5, currency: "CLP", merchant: "X", counterparty: null,
        category: "otros", date: null, account_hint: null, payment_method: "debit_card", installment: null,
        is_recurring_candidate: false, is_transfer_candidate: false,
        confidence: 0.8, needs_review: false, reason: "monto malo",
      }) } }] }),
    }) as any;
    const p2 = new GroqProvider();
    (p2 as any).apiKey = "test-key";
    const out2 = await p2.classify(baseInput as any);
    expect((out2 as any).provider_fallback).toBeDefined();
  });
  it("sin GROQ_MODEL usa DEFAULT_GROQ_MODEL (no el default viejo decomisionado)", async () => {
    const prevModel = process.env.GROQ_MODEL;
    delete (process.env as any).GROQ_MODEL;
    try {
      const bodies: any[] = [];
      (globalThis as any).fetch = async (_url: any, opts: any) => {
        bodies.push(JSON.parse(opts.body));
        return { ok: true, status: 200, json: async () => ({ choices: [{ message: { content: validLLMContent() } }] }) } as any;
      };
      const p = new GroqProvider();
      (p as any).apiKey = "test-key";
      await p.classify(baseInput as any);
      expect(bodies.length).toBeGreaterThan(0);
      expect(bodies[0].model).toBe(DEFAULT_GROQ_MODEL);
      // Guard anti-regresión: el default no puede ser un ID retirado por Groq
      // (https://console.groq.com/docs/deprecations, verificado 2026-11-22).
      const RETIRED_MODELS = [
        "llama-3.1-",
        "llama-3.3-70b-versatile",
        "qwen/qwen3-32b",
        "qwen/qwen3.6-27b",
        "groq/compound",
      ];
      for (const retired of RETIRED_MODELS) {
        expect(DEFAULT_GROQ_MODEL.startsWith(retired)).toBe(false);
        expect(bodies[0].model.startsWith(retired)).toBe(false);
      }
    } finally {
      if (prevModel !== undefined) process.env.GROQ_MODEL = prevModel;
    }
  });
});
