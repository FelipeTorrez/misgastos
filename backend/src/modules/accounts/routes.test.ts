import { describe, it, expect, vi, beforeEach } from "vitest";
import Fastify from "fastify";
import { parseCLP, formatCLP } from "../../utils/money.js";

const { accounts, updatePayloads } = vi.hoisted(() => ({
  accounts: [] as any[],
  updatePayloads: [] as any[],
}));

// Mock de supabase que registra el payload de cada update, para poder afirmar
// que el PATCH solo escribe campos de la whitelist.
vi.mock("../../lib/supabase.js", () => {
  const query = (_table: string) => ({
    select: (_cols?: string) => ({
      eq: (f1: string, v1: any) => ({
        eq: (f2: string, v2: any) => ({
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
            select: () => ({
              single: async () => {
                const row = accounts.find((r: any) => r[f1] === v1 && r[f2] === v2);
                if (!row) return { data: null, error: { message: "not found" } };
                Object.assign(row, payload);
                return { data: { ...row }, error: null };
              },
            }),
          }),
        }),
      };
    },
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
});
