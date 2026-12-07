import { describe, it, expect, vi, beforeEach } from "vitest";
import Fastify from "fastify";
import { parseCLP, formatCLP } from "../../utils/money.js";

const { accounts, updatePayloads, dbError } = vi.hoisted(() => ({
  accounts: [] as any[],
  updatePayloads: [] as any[],
  dbError: { value: null as any },
}));

// Mock de supabase que registra el payload de cada update, para poder afirmar
// que el PATCH solo escribe campos de la whitelist.
vi.mock("../../lib/supabase.js", () => {
  const query = (_table: string) => ({
    select: (_cols?: string) => ({
      eq: (f1: string, v1: any) => ({
        eq: (f2: string, v2: any) => ({
          // PATCH {} lee con limit(1): PostgREST devuelve array, vacío si no hay fila.
          limit: async (_n: number) => {
            if (dbError.value) return { data: null, error: dbError.value };
            const rows = accounts.filter((r: any) => r[f1] === v1 && r[f2] === v2);
            return { data: rows.map((r: any) => ({ ...r })), error: null };
          },
          single: async () => {
            const row = accounts.find((r: any) => r[f1] === v1 && r[f2] === v2);
            return row ? { data: { ...row }, error: null } : { data: null, error: { message: "not found" } };
          },
          order: async () => ({ data: accounts.filter((r: any) => r[f1] === v1), error: null }),
        }),
        single: async () => {
          const row = accounts.find((r: any) => r[f1] === v1);
          return row ? { data: { ...row }, error: null } : { data: null, error: { message: "not found" } };
        },
        order: async () => ({ data: accounts.filter((r: any) => r[f1] === v1), error: null }),
      }),
    }),
    update: (payload: any) => {
      updatePayloads.push({ ...payload });
      return {
        eq: (f1: string, v1: any) => ({
          eq: (f2: string, v2: any) => ({
            // PostgREST: UPDATE ... select() devuelve array (vacío si no tocó filas).
            select: async (_cols?: string) => {
              if (dbError.value) return { data: null, error: dbError.value };
              const row = accounts.find((r: any) => r[f1] === v1 && r[f2] === v2);
              if (!row) return { data: [], error: null };
              Object.assign(row, payload);
              return { data: [{ ...row }], error: null };
            },
          }),
        }),
      };
    },
    delete: () => ({
      eq: (f1: string, v1: any) => ({
        eq: (f2: string, v2: any) => ({
          select: async (_cols?: string) => {
            const idx = accounts.findIndex((r: any) => r[f1] === v1 && r[f2] === v2);
            if (idx < 0) return { data: [], error: null };
            const [row] = accounts.splice(idx, 1);
            return { data: [{ id: row.id }], error: null };
          },
        }),
      }),
    }),
  });
  return { supabase: { from: query }, getUserId: () => "u1", isMockMode: false };
});

import { accountRoutes } from "./routes.js";

const ACCOUNT_ID = "11111111-1111-4111-8111-111111111111";

describe("money", () => {
  it("parse $32.990", () => expect(parseCLP("$32.990")).toBe(32990));
  it("format 32990", () => expect(formatCLP(32990)).toContain("32.990"));
});

describe("PATCH /v1/accounts/:id — whitelist de campos", () => {
  let app: any;

  beforeEach(async () => {
    accounts.length = 0;
    updatePayloads.length = 0;
    dbError.value = null;
    accounts.push({
      id: ACCOUNT_ID,
      user_id: "u1",
      name: "Cuenta RUT",
      type: "vista",
      currency: "CLP",
      include_in_balance: true,
      credit_limit: null,
    });
    app = Fastify();
    await app.register(accountRoutes);
  });

  it("PATCH {name} escribe solo el nombre, sin user_id", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: `/v1/accounts/${ACCOUNT_ID}`,
      payload: { name: "Cuenta RUT Bci" },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().name).toBe("Cuenta RUT Bci");
    expect(updatePayloads).toHaveLength(1);
    expect(updatePayloads[0]).toEqual({ name: "Cuenta RUT Bci" });
    expect("user_id" in updatePayloads[0]).toBe(false);
  });

  it("PATCH {name, user_id} rechaza user_id con 400 y no escribe nada", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: `/v1/accounts/${ACCOUNT_ID}`,
      payload: { name: "Cuenta RUT Bci", user_id: "22222222-2222-4222-8222-222222222222" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().formErrors.join(" ")).toContain("user_id");
    expect(updatePayloads).toHaveLength(0);
    expect(accounts[0].user_id).toBe("u1");
  });

  it("PATCH {type:'banco'} responde 400 con flatten y no escribe", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: `/v1/accounts/${ACCOUNT_ID}`,
      payload: { type: "banco" },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().fieldErrors.type).toBeTruthy();
    expect(updatePayloads).toHaveLength(0);
    expect(accounts[0].type).toBe("vista");
  });

  it("PATCH {} responde 200 sin cambios", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: `/v1/accounts/${ACCOUNT_ID}`,
      payload: {},
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().name).toBe("Cuenta RUT");
    expect(updatePayloads).toHaveLength(0);
  });

  it("PATCH con :id no-uuid responde 400", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: "/v1/accounts/abc123",
      payload: { name: "Otra" },
    });
    expect(res.statusCode).toBe(400);
    expect(updatePayloads).toHaveLength(0);
  });

  it("PATCH con uuid inexistente → 404 {error:'account not found'} (no 400 con PGRST116)", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: "/v1/accounts/99999999-9999-4999-8999-999999999999",
      payload: { name: "Otra" },
    });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: "account not found" });
  });

  it("PATCH {} con uuid inexistente → 404 (la lectura tampoco es 400)", async () => {
    const res = await app.inject({
      method: "PATCH",
      url: "/v1/accounts/99999999-9999-4999-8999-999999999999",
      payload: {},
    });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: "account not found" });
    expect(updatePayloads).toHaveLength(0);
  });

  it("PATCH con fallo de DB → 503 db_unavailable", async () => {
    dbError.value = { message: "db down" };
    const res = await app.inject({
      method: "PATCH",
      url: `/v1/accounts/${ACCOUNT_ID}`,
      payload: { name: "Otra" },
    });
    expect(res.statusCode).toBe(503);
    expect(res.json()).toMatchObject({ error: "db down", code: "db_unavailable" });
  });
});

describe("DELETE /v1/accounts/:id — borrado real vs 404", () => {
  let app: any;

  beforeEach(async () => {
    accounts.length = 0;
    accounts.push({
      id: ACCOUNT_ID,
      user_id: "u1",
      name: "Cuenta RUT",
      type: "vista",
      currency: "CLP",
      include_in_balance: true,
      credit_limit: null,
    });
    app = Fastify();
    await app.register(accountRoutes);
  });

  it("id propio → 200 {ok:true, deleted:1} y desaparece", async () => {
    const res = await app.inject({ method: "DELETE", url: `/v1/accounts/${ACCOUNT_ID}` });
    expect(res.statusCode).toBe(200);
    expect(res.json()).toEqual({ ok: true, deleted: 1 });
    expect(accounts).toHaveLength(0);
  });

  it("uuid válido inexistente → 404, no 200 {ok:true}", async () => {
    const res = await app.inject({
      method: "DELETE",
      url: "/v1/accounts/99999999-9999-4999-8999-999999999999",
    });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: "account not found" });
    expect(accounts).toHaveLength(1);
  });
});
