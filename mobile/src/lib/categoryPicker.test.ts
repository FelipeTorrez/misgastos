import { describe, expect, it } from "vitest";
import { pickerCats } from "./categoryPicker";
import type { Category } from "./categories";

/** Las 14 categorías del sistema (seed de 001_initial.sql). */
const REAL_14: Category[] = [
  { id: "00000000-0000-0000-0000-000000000001", label: "Vivienda", slug: "vivienda" },
  { id: "00000000-0000-0000-0000-000000000002", label: "Alimentación", slug: "alimentacion" },
  { id: "00000000-0000-0000-0000-000000000003", label: "Supermercado", slug: "supermercado" },
  { id: "00000000-0000-0000-0000-000000000004", label: "Transporte", slug: "transporte" },
  { id: "00000000-0000-0000-0000-000000000005", label: "Salud", slug: "salud" },
  { id: "00000000-0000-0000-0000-000000000006", label: "Educación", slug: "educacion" },
  { id: "00000000-0000-0000-0000-000000000007", label: "Entretenimiento", slug: "entretenimiento" },
  { id: "00000000-0000-0000-0000-000000000008", label: "Restaurantes", slug: "restaurantes" },
  { id: "00000000-0000-0000-0000-000000000009", label: "Compras", slug: "compras" },
  { id: "00000000-0000-0000-0000-000000000010", label: "Suscripciones", slug: "suscripciones" },
  { id: "00000000-0000-0000-0000-000000000011", label: "Deudas", slug: "deudas" },
  { id: "00000000-0000-0000-0000-000000000012", label: "Servicios", slug: "servicios" },
  { id: "00000000-0000-0000-0000-000000000013", label: "Transferencias", slug: "transferencias" },
  { id: "00000000-0000-0000-0000-000000000014", label: "Otros", slug: "otros" },
];

const EXPECTED_ORDER = [
  "Alimentación",
  "Compras",
  "Deudas",
  "Educación",
  "Entretenimiento",
  "Otros",
  "Restaurantes",
  "Salud",
  "Servicios",
  "Supermercado",
  "Suscripciones",
  "Transferencias",
  "Transporte",
  "Vivienda",
];

describe("pickerCats", () => {
  it("no recorta: entran las 14 categorías y salen las 14", () => {
    const out = pickerCats(REAL_14);
    expect(out).toHaveLength(14);
    expect(out.map(c => c.slug).sort()).toEqual(REAL_14.map(c => c.slug).sort());
  });

  it("elimina duplicados por id", () => {
    const out = pickerCats([...REAL_14, ...REAL_14, REAL_14[3]!]);
    expect(out).toHaveLength(14);
    expect(new Set(out.map(c => c.id)).size).toBe(14);
  });

  it("ordena alfabéticamente en es-CL sin depender del orden de entrada", () => {
    const reversed = [...REAL_14].reverse();
    expect(pickerCats(REAL_14).map(c => c.label)).toEqual(EXPECTED_ORDER);
    expect(pickerCats(reversed).map(c => c.label)).toEqual(EXPECTED_ORDER);
  });

  it("no muta el arreglo original", () => {
    const copy = [...REAL_14];
    pickerCats(copy);
    expect(copy).toEqual(REAL_14);
  });

  it("tolera listas vacías", () => {
    expect(pickerCats([])).toEqual([]);
  });
});
