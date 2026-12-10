import type { Category } from "./categories";

/** Tipos que no se presupuestan: ingreso (Ahorro) y transferencia (entre cuentas). */
const NOT_BUDGETABLE = new Set(["income", "transfer"]);

/**
 * Categorías elegibles para un presupuesto: gasto, suscripciones y deudas.
 * Las categorías sin `type` se incluyen, porque el respaldo `SYSTEM_CATEGORIES`
 * no envía ese campo y dejarlas fuera volvería a vaciar el selector.
 */
export function budgetableCats(cats: Category[]): Category[] {
  return cats.filter(c => !c.type || !NOT_BUDGETABLE.has(c.type));
}
