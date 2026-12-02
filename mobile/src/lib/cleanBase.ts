/**
 * "Limpiar base" — borra TODOS los movimientos del usuario.
 *
 * `GET /v1/transactions` tiene default 200 y marca `x-transactions-truncated:1`
 * cuando la respuesta se cortó (backend/src/modules/transactions/routes.ts).
 * Leer sin limit borraba 200 de 418 y la alerta decía "Borrados 200": la base
 * quedaba con movimientos vivos y el usuario creía que estaba limpia.
 *
 * Acá se lee con el máximo permitido (500), se mira el header de truncado y se
 * repite lectura + borrado hasta que una lectura devuelva 0 filas, contando
 * ok y fallidos de cada DELETE. Sin endpoint bulk ni cambios de backend.
 */

export const PAGE_LIMIT = 500;
/** Tope de vueltas para no ciclar si el backend sigue devolviendo filas. */
export const MAX_PASSES = 50;

export type HeadersLike = { get(name: string): string | null };

export type ResponseLike = {
  ok: boolean;
  status: number;
  headers: HeadersLike;
  json(): Promise<any>;
};

export type FetchLike = (url: string, init?: { method?: string }) => Promise<ResponseLike>;

export type CountResult = { count: number; truncated: boolean };

export type CleanResult = {
  deleted: number;
  /** DELETEs que respondieron !ok (o filas sin id). */
  failed: number;
  /** Filas que siguen existiendo al terminar. */
  remaining: number;
  /** true si la lectura final vino truncada (remaining es un mínimo). */
  remainingTruncated: boolean;
  /** Cuántas lecturas hizo el bucle (debug/tests). */
  passes: number;
};

/** Lectura de solo conteo: no borra nada. */
export async function countTransactions(fetchFn: FetchLike, apiUrl: string): Promise<CountResult> {
  const res = await fetchFn(`${apiUrl}/v1/transactions?limit=${PAGE_LIMIT}`);
  if (!res.ok) throw new Error(`GET /v1/transactions → HTTP ${res.status}`);
  const body = await res.json();
  const rows = Array.isArray(body) ? body : [];
  return {
    count: rows.length,
    truncated: res.headers.get("x-transactions-truncated") === "1",
  };
}

/** Mensaje del Alert de confirmación, con el total real leído antes de borrar. */
export function confirmMessage(count: number, truncated: boolean): string {
  const total = truncated ? `${count} o más` : String(count);
  return `¿Borrar los ${total} movimientos? No se puede deshacer.`;
}

/**
 * Lee y borra en bucle hasta que una lectura devuelva 0 filas.
 * Los DELETE se cuentan por `res.ok`; los fallidos no se reintentan en la misma
 * vuelta para no quedar girando sobre filas que el backend rechaza.
 */
export async function cleanAllTransactions(fetchFn: FetchLike, apiUrl: string): Promise<CleanResult> {
  let deleted = 0;
  let failed = 0;
  let passes = 0;
  // Una fila que ya falló no se reintenta en la misma corrida: si el backend
  // la rechaza, reintentar solo infla el conteo. Se reporta en `remaining`.
  const failedIds = new Set<string>();

  for (let pass = 0; pass < MAX_PASSES; pass++) {
    passes = pass + 1;
    const res = await fetchFn(`${apiUrl}/v1/transactions?limit=${PAGE_LIMIT}`);
    if (!res.ok) throw new Error(`GET /v1/transactions → HTTP ${res.status}`);
    const body = await res.json();
    const rows = Array.isArray(body) ? body : [];
    if (rows.length === 0) break;

    let deletedThisPass = 0;
    for (const t of rows) {
      if (!t?.id) {
        failed++;
        continue;
      }
      if (failedIds.has(t.id)) continue;
      const del = await fetchFn(`${apiUrl}/v1/transactions/${encodeURIComponent(t.id)}`, { method: "DELETE" });
      if (del.ok) {
        deleted++;
        deletedThisPass++;
      } else {
        failed++;
        failedIds.add(t.id);
      }
    }
    if (deletedThisPass === 0) break;
  }

  const finalCount = await countTransactions(fetchFn, apiUrl);
  return {
    deleted,
    failed,
    remaining: finalCount.count,
    remainingTruncated: finalCount.truncated,
    passes,
  };
}

/** Texto final: éxito solo si no queda ninguna fila. */
export function cleanSummary(r: CleanResult): string {
  if (r.remaining === 0) {
    return r.failed > 0
      ? `Base limpia: ${r.deleted} movimientos borrados (${r.failed} fallidos)`
      : `Base limpia: ${r.deleted} movimientos borrados`;
  }
  const remaining = r.remainingTruncated ? `${r.remaining} o más` : String(r.remaining);
  return `Se borraron ${r.deleted} y quedan ${remaining} - reintenta`;
}
