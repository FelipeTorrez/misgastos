import { describe, expect, it } from "vitest";
import {
  PAGE_LIMIT,
  cleanAllTransactions,
  cleanSummary,
  confirmMessage,
  countTransactions,
  type FetchLike,
  type ResponseLike,
} from "./cleanBase";

function jsonResponse(body: any, headers: Record<string, string> = {}): ResponseLike {
  return {
    ok: true,
    status: 200,
    headers: { get: (name: string) => headers[name.toLowerCase()] ?? null },
    json: async () => body,
  };
}

/** Backend falso con el mismo contrato que transactions/routes.ts. */
function fakeBackend(ids: string[], opts: { failIds?: string[] } = {}) {
  const rows = ids.map(id => ({ id }));
  const failIds = new Set(opts.failIds ?? []);
  const deletes: string[] = [];
  let gets = 0;

  const fetchFn: FetchLike = async (url, init) => {
    const u = new URL(url);
    if (init?.method === "DELETE") {
      const id = decodeURIComponent(u.pathname.split("/").pop() ?? "");
      deletes.push(id);
      if (failIds.has(id)) {
        return { ok: false, status: 400, headers: { get: () => null }, json: async () => ({ error: "no" }) };
      }
      const i = rows.findIndex(r => r.id === id);
      if (i >= 0) rows.splice(i, 1);
      return jsonResponse({ ok: true });
    }
    gets++;
    const limit = Number(u.searchParams.get("limit") ?? "200");
    const page = rows.slice(0, limit);
    return jsonResponse(page, page.length >= limit ? { "x-transactions-truncated": "1" } : {});
  };

  return { fetchFn, rows, deletes, getGets: () => gets };
}

const API = "http://localhost:3000";

describe("countTransactions", () => {
  it("cuenta las 418 filas reales sin truncar (limit=500)", async () => {
    const backend = fakeBackend(Array.from({ length: 418 }, (_, i) => `t${i}`));
    const r = await countTransactions(backend.fetchFn, API);
    expect(r).toEqual({ count: 418, truncated: false });
  });

  it("marca truncado cuando la lectura llega al límite de página", async () => {
    const backend = fakeBackend(Array.from({ length: PAGE_LIMIT + 1 }, (_, i) => `t${i}`));
    const r = await countTransactions(backend.fetchFn, API);
    expect(r).toEqual({ count: PAGE_LIMIT, truncated: true });
  });

  it("propaga el error si el GET no responde ok", async () => {
    const fetchFn: FetchLike = async () => ({ ok: false, status: 500, headers: { get: () => null }, json: async () => ({}) });
    await expect(countTransactions(fetchFn, API)).rejects.toThrow("HTTP 500");
  });
});

describe("confirmMessage", () => {
  it("dice el total real antes de borrar", () => {
    expect(confirmMessage(418, false)).toBe("¿Borrar los 418 movimientos? No se puede deshacer.");
  });

  it("no inventa un número exacto si la lectura vino truncada", () => {
    expect(confirmMessage(500, true)).toBe("¿Borrar los 500 o más movimientos? No se puede deshacer.");
  });
});

describe("cleanAllTransactions", () => {
  it("borra las 418, no solo las 200 del default", async () => {
    const backend = fakeBackend(Array.from({ length: 418 }, (_, i) => `t${i}`));
    const r = await cleanAllTransactions(backend.fetchFn, API);
    expect(r.deleted).toBe(418);
    expect(r.failed).toBe(0);
    expect(r.remaining).toBe(0);
    expect(backend.rows).toHaveLength(0);
    expect(backend.deletes).toHaveLength(418);
    expect(cleanSummary(r)).toBe("Base limpia: 418 movimientos borrados");
  });

  it("sigue leyendo páginas hasta que una lectura devuelve 0 filas", async () => {
    const backend = fakeBackend(Array.from({ length: 1200 }, (_, i) => `t${i}`));
    const r = await cleanAllTransactions(backend.fetchFn, API);
    expect(r.deleted).toBe(1200);
    expect(r.remaining).toBe(0);
    expect(r.passes).toBe(4); // 500 + 500 + 200 + lectura vacía
    expect(cleanSummary(r)).toBe("Base limpia: 1200 movimientos borrados");
  });

  it("cuenta los DELETE fallidos y avisa cuántos quedan", async () => {
    const backend = fakeBackend(["a", "b", "c"], { failIds: ["b"] });
    const r = await cleanAllTransactions(backend.fetchFn, API);
    expect(r.deleted).toBe(2);
    expect(r.failed).toBe(1);
    expect(r.remaining).toBe(1);
    expect(backend.rows.map(x => x.id)).toEqual(["b"]);
    expect(cleanSummary(r)).toBe("Se borraron 2 y quedan 1 - reintenta");
  });

  it("no reporta base limpia si la lectura final sigue truncada", async () => {
    // El backend nunca borra: cada lectura devuelve 500 y ningún DELETE avanza.
    const rows = Array.from({ length: 500 }, (_, i) => ({ id: `t${i}` }));
    const fetchFn: FetchLike = async (_url, init) => {
      if (init?.method === "DELETE") {
        return { ok: false, status: 400, headers: { get: () => null }, json: async () => ({}) };
      }
      return jsonResponse(rows, { "x-transactions-truncated": "1" });
    };
    const r = await cleanAllTransactions(fetchFn, API);
    expect(r.deleted).toBe(0);
    expect(r.remaining).toBe(500);
    expect(r.remainingTruncated).toBe(true);
    expect(cleanSummary(r)).toBe("Se borraron 0 y quedan 500 o más - reintenta");
  });
});
