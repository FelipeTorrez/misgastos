import type { Category } from "./categories";

/**
 * Categorías del selector de "Agregar movimiento": todas las disponibles,
 * deduplicadas por id y en orden alfabético estable (es-CL), para que el
 * orden no dependa de cómo las devuelva la API.
 */
export function pickerCats(cats: Category[]): Category[] {
  const seen = new Set<string>();
  const unique: Category[] = [];
  for (const c of cats) {
    if (!c?.id || seen.has(c.id)) continue;
    seen.add(c.id);
    unique.push(c);
  }
  return unique.sort((a, b) => a.label.localeCompare(b.label, "es-CL"));
}
