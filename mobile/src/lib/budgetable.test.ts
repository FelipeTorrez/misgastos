import { describe, expect, it } from "vitest";
import { budgetableCats } from "./budgetable";
import type { Category } from "./categories";

/** Las 14 categorías vigentes del sistema (001_initial.sql + 004_personal_14_categories.sql). */
const REAL_14: Category[] = [
  { id: "00000000-0000-0000-0000-000000000001", label: "Vivienda", slug: "vivienda", type: "expense" },
  { id: "00000000-0000-0000-0000-000000000002", label: "Supermercado", slug: "supermercado", type: "expense" },
  { id: "00000000-0000-0000-0000-000000000003", label: "Transporte", slug: "transporte", type: "expense" },
  { id: "00000000-0000-0000-0000-000000000004", label: "Salud", slug: "salud", type: "expense" },
  { id: "00000000-0000-0000-0000-000000000005", label: "Entretenimiento", slug: "entretenimiento", type: "expense" },
  { id: "00000000-0000-0000-0000-000000000006", label: "Restaurantes", slug: "restaurantes", type: "expense" },
  { id: "00000000-0000-0000-0000-000000000007", label: "Compras", slug: "compras", type: "expense" },
  { id: "00000000-0000-0000-0000-000000000008", label: "Suscripciones", slug: "suscripciones", type: "subscription" },
  { id: "00000000-0000-0000-0000-000000000009", label: "Deudas", slug: "deudas", type: "debt" },
  { id: "00000000-0000-0000-0000-000000000010", label: "Servicios", slug: "servicios", type: "expense" },
  { id: "00000000-0000-0000-0000-000000000011", label: "Transferencias", slug: "transferencias", type: "transfer" },
  { id: "00000000-0000-0000-0000-000000000012", label: "Otros", slug: "otros", type: "expense" },
  { id: "00000000-0000-0000-0000-000000000013", label: "Hogar y Aseo", slug: "hogar", type: "expense" },
  { id: "00000000-0000-0000-0000-000000000014", label: "Ahorro", slug: "ahorro", type: "income" },
];

describe("budgetableCats", () => {
  it("deja 12 de las 14 categorías reales", () => {
    const out = budgetableCats(REAL_14);
    expect(out).toHaveLength(12);
    expect(out.map(c => c.slug).sort()).toEqual([
      "compras",
      "deudas",
      "entretenimiento",
      "hogar",
      "otros",
      "restaurantes",
      "salud",
      "servicios",
      "supermercado",
      "suscripciones",
      "transporte",
      "vivienda",
    ]);
  });

  it("incluye Suscripciones (subscription) y Deudas (debt)", () => {
    const slugs = budgetableCats(REAL_14).map(c => c.slug);
    expect(slugs).toContain("suscripciones");
    expect(slugs).toContain("deudas");
  });

  it("excluye Ahorro (income) y Transferencias (transfer)", () => {
    const slugs = budgetableCats(REAL_14).map(c => c.slug);
    expect(slugs).not.toContain("ahorro");
    expect(slugs).not.toContain("transferencias");
  });

  it("incluye categorías sin type (respaldo SYSTEM_CATEGORIES)", () => {
    const sinType: Category = { id: "sin-type", label: "Alimentación", slug: "alimentacion" };
    expect(budgetableCats([sinType])).toEqual([sinType]);
  });

  it("no muta el arreglo original y conserva el orden", () => {
    const copy = [...REAL_14];
    const out = budgetableCats(copy);
    expect(copy).toEqual(REAL_14);
    expect(out.map(c => c.id)).toEqual(
      REAL_14.filter(c => c.slug !== "ahorro" && c.slug !== "transferencias").map(c => c.id),
    );
  });

  it("tolera listas vacías", () => {
    expect(budgetableCats([])).toEqual([]);
  });
});
