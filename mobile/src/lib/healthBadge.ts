/**
 * Helper puro para la Card "Conexión" de Config.
 *
 * `/health` devuelve `{ status, version, phase, schema:{ok,missing,unchecked?},
 * config:{missing,placeholder} }`. Antes la pantalla pintaba "● Conectado" en
 * verde con sólo recibir JSON, así que un backend degradado (columna faltante,
 * env placeholder) se veía sano desde el celular. Este helper traduce ese body
 * a un badge: sólo `status === "ok"` es verde.
 *
 * `schema.unchecked` (no se pudo verificar la columna) también cuenta como
 * degradado: el backend ya lo reporta como `status: "degraded"`, y no poder
 * verificar nunca es sinónimo de estar sano (pitfall 54).
 */

export type HealthTone = "ok" | "degraded" | "unknown";

export type ConnectionMode = {
  label: string;
  mode: "mock" | "supabase" | "unknown";
};

export type HealthBadge = {
  label: string;
  tone: HealthTone;
  /** Nombres de lo que falta / no se pudo verificar; null si no aplica. */
  detail: string | null;
};

const MAX_DETAILS = 3;

function names(list: unknown): string[] {
  return Array.isArray(list) ? list.filter((v): v is string => typeof v === "string") : [];
}

export function healthBadge(h: any): HealthBadge {
  // Sin body o sin `status` no hay nada que afirmar (el backend siempre lo
  // manda): no se asume sano, pero tampoco se inventa un degradado.
  if (!h || typeof h.status !== "string") {
    return { label: "Verificando...", tone: "unknown", detail: null };
  }

  if (h.status === "ok") return { label: "Conectado", tone: "ok", detail: null };

  const problems = [
    ...names(h.schema?.missing),
    ...names(h.config?.missing),
    ...names(h.config?.placeholder),
    ...names(h.schema?.unchecked),
  ].slice(0, MAX_DETAILS);

  return {
    label: "Degradado",
    tone: "degraded",
    detail: problems.length > 0 ? problems.join(", ") : null,
  };
}

/**
 * Modo de conexión que reporta el backend (`mode` en `/health`).
 *
 * Antes la pantalla infería el modo con `health.phase?.includes("mock")`, pero
 * `phase` es un texto de producto ("Agente Financiero Finan...") y jamás
 * contiene "mock": con isMockMode activo igual decía "Supabase real".
 *
 * Sin el campo se devuelve "—": un backend viejo en Railway puede no exponerlo
 * todavía y adivinar sería peor que no afirmar nada.
 */
export function connectionMode(h: any): ConnectionMode {
  if (h?.mode === "mock") return { label: "Mock (sin Supabase)", mode: "mock" };
  if (h?.mode === "supabase") return { label: "Supabase", mode: "supabase" };
  return { label: "—", mode: "unknown" };
}
