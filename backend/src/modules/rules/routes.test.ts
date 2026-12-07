import { describe, it, expect, vi, beforeEach } from "vitest";
import Fastify from "fastify";

const { mockRules, nextId, db } = vi.hoisted(() => {
  const mockRules: any[] = [];
  return { mockRules, nextId: { v: 1 }, db: { error: null as any } };
});

vi.mock("../../lib/supabase.js", () => {
  // ids de regla con forma de uuid: las rutas PATCH/DELETE validan :id.
  const mkId = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
  const listResult = () => db.error
    ? { data: null, error: db.error }
    : { data: [...mockRules].sort((a: any, b: any) => (b.hits_count ?? 0) - (a.hits_count ?? 0)), error: null };
  const query = (_table: string) => {
    return {
      select: () => ({
        eq: (f1: string, v1: any) => ({
          eq: (f2: string, v2: any) => ({
            single: async () => {
              const found = mockRules.find((r: any) => r[f1] === v1 && r[f2] === v2);
              return { data: found ?? null, error: found ? null : { message: "not found" } };
            },
          }),
          order: (_f: string, _opts: any) => ({
            order: (_f2: string, _opts2: any) => ({
              then: (cb: any) => cb(listResult())
            }),
            then: (cb: any) => cb(listResult())
          }),
        }),
        then: (cb: any) => cb({ data: [...mockRules], error: null })
      }),
      insert: (row: any) => {
        const r = { id: mkId(nextId.v++), hits_count: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...row };
        mockRules.push(r);
        return { select: () => ({ single: async () => ({ data: r, error: null }) }) };
      },
      upsert: (row: any, _opts: any) => {
        const idx = mockRules.findIndex((r: any) => r.user_id === row.user_id && r.merchant_normalized === row.merchant_normalized);
        if (idx >= 0) {
          Object.assign(mockRules[idx], row);
          return { select: () => ({ single: async () => ({ data: mockRules[idx], error: null }) }) };
        }
        const r = { id: mkId(nextId.v++), hits_count: 0, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), ...row };
        mockRules.push(r);
        return { select: () => ({ single: async () => ({ data: r, error: null }) }) };
      },
      update: (updates: any) => ({
        eq: (f1: string, v1: any) => ({
          eq: (f2: string, v2: any) => ({
            // PostgREST: UPDATE ... select() devuelve array (vacío si no tocó filas).
            select: async (_cols?: string) => {
              if (db.error) return { data: null, error: db.error };
              const idx = mockRules.findIndex((r: any) => r[f1] === v1 && r[f2] === v2);
              if (idx < 0) return { data: [], error: null };
              Object.assign(mockRules[idx], updates);
              return { data: [mockRules[idx]], error: null };
            },
          })
        })
      }),
      delete: () => ({
        eq: (f1: string, v1: any) => ({
          eq: (f2: string, v2: any) => ({
            select: async (_cols?: string) => {
              const idx = mockRules.findIndex((r: any) => r[f1] === v1 && r[f2] === v2);
              if (idx < 0) return { data: [], error: null };
              const [row] = mockRules.splice(idx, 1);
              return { data: [{ id: row.id }], error: null };
            }
          })
        })
      })
    };
  };
  return { supabase: { from: query }, getUserId: () => "u1", isMockMode: false };
});

import { ruleRoutes } from "./routes.js";

const CAT_A = "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa";
const CAT_B = "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb";

describe("Phase 8 — Rules CRUD API", () => {
  let app: any;

  beforeEach(async () => {
    mockRules.length = 0;
    nextId.v = 1;
    db.error = null;
    app = Fastify();
    await app.register(ruleRoutes);
  });

  it("POST /v1/rules crea regla", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/v1/rules",
      payload: { merchant_normalized: "spotify", preferred_category_id: CAT_A }
    });
    expect(res.statusCode).toBe(201);
    const body = res.json();
    expect(body.merchant_normalized).toBe("spotify");
    expect(body.preferred_category_id).toBe(CAT_A);
    expect(body.hits_count).toBe(0);
  });

  it("GET /v1/rules lista reglas del usuario", async () => {
    await app.inject({ method: "POST", url: "/v1/rules", payload: { merchant_normalized: "spotify", preferred_category_id: CAT_A } });
    await app.inject({ method: "POST", url: "/v1/rules", payload: { merchant_normalized: "uber", preferred_category_id: CAT_B } });
    
    const res = await app.inject({ method: "GET", url: "/v1/rules" });
    expect(res.statusCode).toBe(200);
    expect(res.json().length).toBe(2);
  });

  it("GET /v1/rules con fallo de DB → 503, no lista vacía", async () => {
    db.error = { message: "rls denied" };
    const res = await app.inject({ method: "GET", url: "/v1/rules" });
    expect(res.statusCode).toBe(503);
    expect(res.json()).toMatchObject({ error: "rls denied", code: "db_unavailable" });
  });

  it("PATCH /v1/rules/:id actualiza categoría", async () => {
    const create = await app.inject({ method: "POST", url: "/v1/rules", payload: { merchant_normalized: "spotify", preferred_category_id: CAT_A } });
    const ruleId = create.json().id;

    const res = await app.inject({ method: "PATCH", url: `/v1/rules/${ruleId}`, payload: { preferred_category_id: CAT_B } });
    expect(res.statusCode).toBe(200);
    expect(res.json().preferred_category_id).toBe(CAT_B);
  });

  it("PATCH /v1/rules/:id con uuid válido inexistente → 404, no 400 con PGRST116", async () => {
    const res = await app.inject({ method: "PATCH", url: "/v1/rules/99999999-9999-4999-8999-999999999999", payload: { preferred_category_id: CAT_B } });
    expect(res.statusCode).toBe(404);
    expect(res.json()).toEqual({ error: "rule not found" });
  });

  it("PATCH /v1/rules/:id con fallo de DB → 503 db_unavailable", async () => {
    db.error = { message: "db down" };
    const res = await app.inject({ method: "PATCH", url: "/v1/rules/99999999-9999-4999-8999-999999999999", payload: { preferred_category_id: CAT_B } });
    expect(res.statusCode).toBe(503);
    expect(res.json()).toMatchObject({ error: "db down", code: "db_unavailable" });
  });

  it("DELETE /v1/rules/:id elimina regla", async () => {
    const create = await app.inject({ method: "POST", url: "/v1/rules", payload: { merchant_normalized: "spotify", preferred_category_id: CAT_A } });
    const ruleId = create.json().id;

    const del = await app.inject({ method: "DELETE", url: `/v1/rules/${ruleId}` });
    expect(del.statusCode).toBe(200);
    expect(del.json()).toEqual({ ok: true, deleted: 1 });

    const list = await app.inject({ method: "GET", url: "/v1/rules" });
    expect(list.json().length).toBe(0);
  });

  it("DELETE /v1/rules/:id con uuid válido inexistente → 404, no 200 {ok:true}", async () => {
    await app.inject({ method: "POST", url: "/v1/rules", payload: { merchant_normalized: "spotify", preferred_category_id: CAT_A } });

    const del = await app.inject({ method: "DELETE", url: "/v1/rules/99999999-9999-4999-8999-999999999999" });
    expect(del.statusCode).toBe(404);
    expect(del.json()).toEqual({ error: "rule not found" });

    const list = await app.inject({ method: "GET", url: "/v1/rules" });
    expect(list.json().length).toBe(1);
  });

  it("PATCH/DELETE /v1/rules/:id con id malformado → 400", async () => {
    const patch = await app.inject({ method: "PATCH", url: "/v1/rules/abc123", payload: { preferred_category_id: CAT_B } });
    expect(patch.statusCode).toBe(400);
    const del = await app.inject({ method: "DELETE", url: "/v1/rules/abc123" });
    expect(del.statusCode).toBe(400);
  });

  it("POST /v1/rules upsert si merchant ya existe", async () => {
    await app.inject({ method: "POST", url: "/v1/rules", payload: { merchant_normalized: "spotify", preferred_category_id: CAT_A } });
    const res = await app.inject({ method: "POST", url: "/v1/rules", payload: { merchant_normalized: "spotify", preferred_category_id: CAT_B } });
    expect(res.statusCode).toBe(201);
    
    const list = await app.inject({ method: "GET", url: "/v1/rules" });
    expect(list.json().length).toBe(1);
    expect(list.json()[0].preferred_category_id).toBe(CAT_B);
  });

  it("POST /v1/rules normaliza merchant", async () => {
    const res = await app.inject({ method: "POST", url: "/v1/rules", payload: { merchant_normalized: "  SPOTIFY  ", preferred_category_id: CAT_A } });
    expect(res.statusCode).toBe(201);
    expect(res.json().merchant_normalized).toBe("spotify");
  });

  it("POST /v1/rules con placeholder 'Desconocido' → 400 y no crea regla", async () => {
    const res = await app.inject({ method: "POST", url: "/v1/rules", payload: { merchant_normalized: "Desconocido", preferred_category_id: CAT_A } });
    expect(res.statusCode).toBe(400);
    expect(res.json().fieldErrors.merchant_normalized).toContain("comercio generico");
    const list = await app.inject({ method: "GET", url: "/v1/rules" });
    expect(list.json().length).toBe(0);
  });
});
