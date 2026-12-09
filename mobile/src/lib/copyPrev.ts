/**
 * Plan de "Copiar del mes anterior": separa lo que hay que crear de lo que ya
 * existe en el mes actual.
 *
 * Importante: esta función NO representa fallos de lectura. Un `list` vacío
 * significa "el periodo anterior no tenía presupuestos", nunca "no se pudo
 * leer". Quien llama debe cortar antes si el GET falló (!res.ok / red caída).
 */

export type PrevBudgetRow = {
  category_id?: string | null;
  amount?: number | null;
};

export type CopyPrevPlan = {
  /** Filas del mes anterior que aún no tienen límite en el mes actual (listas para POST). */
  toCreate: PrevBudgetRow[];
  /** Cuántas filas se omiten porque su categoría ya tiene límite en el mes actual. */
  skipped: number;
};

/** Filas sin `category_id` (p. ej. presupuesto global) no se copian ni se cuentan. */
function isCopyable(b: unknown): b is PrevBudgetRow {
  return typeof b === "object" && b !== null && Boolean((b as PrevBudgetRow).category_id);
}

export function copyPrevPlan(
  list: unknown,
  current: ReadonlyArray<{ category_id?: string | null }>,
): CopyPrevPlan {
  const prevRows = (Array.isArray(list) ? list : []).filter(isCopyable);
  const taken = new Set(current.map(c => c.category_id).filter((id): id is string => Boolean(id)));
  const toCreate: PrevBudgetRow[] = [];
  let skipped = 0;
  for (const b of prevRows) {
    if (taken.has(b.category_id as string)) skipped++;
    else toCreate.push(b);
  }
  return { toCreate, skipped };
}
