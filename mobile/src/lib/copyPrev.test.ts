import { describe, expect, it } from "vitest";
import { copyPrevPlan } from "./copyPrev";

describe("copyPrevPlan", () => {
  it("mes actual vacío: crea todos los límites del anterior", () => {
    const plan = copyPrevPlan(
      [
        { category_id: "cat-a", amount: 100000 },
        { category_id: "cat-b", amount: 50000 },
      ],
      [],
    );
    expect(plan.toCreate.map(b => b.category_id)).toEqual(["cat-a", "cat-b"]);
    expect(plan.skipped).toBe(0);
  });

  it("categoría ya con límite: se omite y se cuenta como skipped", () => {
    const plan = copyPrevPlan(
      [
        { category_id: "cat-a", amount: 100000 },
        { category_id: "cat-b", amount: 50000 },
      ],
      [{ category_id: "cat-a" }],
    );
    expect(plan.toCreate).toEqual([{ category_id: "cat-b", amount: 50000 }]);
    expect(plan.skipped).toBe(1);
  });

  it("todas las categorías ya definidas: nada que crear", () => {
    const plan = copyPrevPlan(
      [{ category_id: "cat-a", amount: 100000 }],
      [{ category_id: "cat-a" }, { category_id: "cat-b" }],
    );
    expect(plan.toCreate).toEqual([]);
    expect(plan.skipped).toBe(1);
  });

  it("filas sin category_id (presupuesto global) no se copian ni se cuentan", () => {
    const plan = copyPrevPlan(
      [
        { category_id: null, amount: 200000 },
        { amount: 300000 },
        { category_id: "cat-a", amount: 100000 },
      ],
      [],
    );
    expect(plan.toCreate).toEqual([{ category_id: "cat-a", amount: 100000 }]);
    expect(plan.skipped).toBe(0);
  });

  it("respuesta no-array: plan vacío sin lanzar", () => {
    expect(copyPrevPlan(null, [])).toEqual({ toCreate: [], skipped: 0 });
    expect(copyPrevPlan({ error: "boom" }, [])).toEqual({ toCreate: [], skipped: 0 });
    expect(copyPrevPlan(undefined, [])).toEqual({ toCreate: [], skipped: 0 });
  });

  it("preserva el amount original para el POST", () => {
    const plan = copyPrevPlan([{ category_id: "cat-a", amount: 12345 }], []);
    expect(plan.toCreate[0].amount).toBe(12345);
  });
});
