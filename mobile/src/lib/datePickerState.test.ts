import { describe, expect, it } from "vitest";
import { pickerState } from "./datePickerState";

const TODAY = "2026-12-11";

describe("pickerState", () => {
  it("sin rango previo: mes actual y sin selección", () => {
    expect(pickerState(null, TODAY)).toEqual({ month: "2026-12", start: null, end: null });
    expect(pickerState(undefined, TODAY)).toEqual({ month: "2026-12", start: null, end: null });
  });

  it("con rango de otro mes: abre ese mes con ambos extremos", () => {
    const range = { from: "2026-10-03", to: "2026-10-20" };
    expect(pickerState(range, TODAY)).toEqual({ month: "2026-10", start: "2026-10-03", end: "2026-10-20" });
  });

  it("reabrir tras aplicar un rango y cambiar de mes no arrastra el rango viejo", () => {
    // 1) Se abre con el rango aplicado.
    const first = pickerState({ from: "2026-11-03", to: "2026-11-09" }, TODAY);
    expect(first).toEqual({ month: "2026-11", start: "2026-11-03", end: "2026-11-09" });

    // 2) El usuario cambia de mes: App deja de pasar `initial` (period pasa a month).
    const reopened = pickerState(null, TODAY);
    expect(reopened).toEqual({ month: "2026-12", start: null, end: null });
    expect(reopened).not.toEqual(first);
  });
});
