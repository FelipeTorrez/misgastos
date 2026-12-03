import { describe, expect, it } from "vitest";
import { filterRules } from "./rulesSearch";

const categories = [
  { id: "cat-transporte", label: "Transporte" },
  { id: "cat-super", label: "Supermercado" },
  { id: "cat-alim", label: "Alimentación" },
];

const rules = [
  {
    id: "1",
    merchant_normalized: "Uber Las Condes CHL",
    preferred_category_id: "cat-transporte",
  },
  {
    id: "2",
    merchant_normalized: "Lider Express",
    preferred_category_id: "cat-super",
  },
  {
    id: "3",
    merchant_normalized: "Jumbo Costanera",
    preferred_category_id: "cat-alim",
  },
  {
    id: "4",
    merchant_normalized: null,
    preferred_category_id: null,
  },
];

describe("filterRules", () => {
  it("'uber' encuentra 'Uber Las Condes CHL'", () => {
    expect(filterRules(rules, "uber", categories).map((r) => r.id)).toEqual(["1"]);
  });

  it("'Las Condes' matchea sin importar mayúsculas", () => {
    expect(filterRules(rules, "Las Condes", categories).map((r) => r.id)).toEqual(["1"]);
  });

  it("'supermercado' encuentra por label de la categoría destino", () => {
    expect(filterRules(rules, "supermercado", categories).map((r) => r.id)).toEqual(["2"]);
  });

  it("tolera acentos: 'alimentacion' encuentra 'Alimentación'", () => {
    expect(filterRules(rules, "alimentacion", categories).map((r) => r.id)).toEqual(["3"]);
  });

  it("query vacía devuelve todas las reglas", () => {
    expect(filterRules(rules, "", categories)).toHaveLength(rules.length);
    expect(filterRules(rules, "   ", categories)).toHaveLength(rules.length);
  });

  it("sin match devuelve []", () => {
    expect(filterRules(rules, "zzz", categories)).toEqual([]);
  });

  it("tolera reglas con null y categorías ausentes", () => {
    expect(filterRules(rules, "uber")).toHaveLength(1);
    expect(filterRules(rules, "cat-transporte", [])).toHaveLength(1);
  });
});
