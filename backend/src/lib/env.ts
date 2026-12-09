/**
 * Validación de entorno de arranque.
 *
 * `supabase.ts` sustituye una key ausente por el literal `"service_role_key"`
 * para que dev y los tests funcionen sin credenciales. El problema es que en
 * producción eso arranca "sano" con una credencial falsa: Supabase responde
 * 401 y el health decía `ok`. Esta comprobación es pura (no lee ni escribe
 * `process.env`) para poder testearla con objetos.
 */

export type EnvCheckResult = { missing: string[]; placeholder: string[]; warnings: string[] };

export type EnvLike = Record<string, string | undefined>;

const REQUIRED_ENV = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"] as const;

// Valores que delatan una credencial de ejemplo (el fallback de supabase.ts).
const PLACEHOLDERS: Record<string, string[]> = {
  SUPABASE_SERVICE_ROLE_KEY: ["service_role_key"],
};

/**
 * Sólo audita en producción: dev y test corren a propósito con Supabase mock
 * o con la key de ejemplo, así que ahí un faltante no es un error.
 */
export function checkEnv(env: EnvLike = process.env): EnvCheckResult {
  if (env.NODE_ENV !== "production") return { missing: [], placeholder: [], warnings: [] };

  const missing: string[] = [];
  const placeholder: string[] = [];
  const warnings: string[] = [];

  // Sin GROQ_API_KEY la ingesta arma el provider mock: la clasificación IA —la
  // feature central— queda apagada y las compras nuevas se guardan en
  // pending_review. No bloquea el boot (mock es un modo válido), pero /health
  // no puede decir "ok".
  if (!env.GROQ_API_KEY?.trim()) {
    warnings.push("GROQ_API_KEY ausente: clasificación IA en modo mock (compras nuevas quedan pending_review)");
  }

  for (const name of REQUIRED_ENV) {
    const value = env[name]?.trim();
    if (!value) {
      missing.push(name);
      continue;
    }

    const known = PLACEHOLDERS[name] ?? [];
    if (known.some((p) => value.toLowerCase().includes(p))) {
      placeholder.push(name);
    }
  }

  return { missing, placeholder, warnings };
}
