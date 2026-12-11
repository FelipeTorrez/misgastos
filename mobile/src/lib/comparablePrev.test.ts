import { describe, expect, it } from "vitest";
import { comparablePrevWindow } from "./comparablePrev";

const cycle = { type: "range", from: "2026-11-20", to: "2026-12-19" } as const;

describe("comparablePrevWindow · rango (ciclo 20→20)", () => {
  it("11 dic: 22 días vividos se comparan contra 20 oct→10 nov (22 días), no contra el ciclo completo", () => {
    expect(comparablePrevWindow(cycle, "2026-12-11")).toEqual({
      from: "2026-10-20",
      to: "2026-11-10",
    });
  });

  it("día 1 del ciclo compara 1 solo día del ciclo anterior", () => {
    expect(comparablePrevWindow(cycle, "2026-11-20")).toEqual({
      from: "2026-10-20",
      to: "2026-10-20",
    });
  });

  it("clampea al largo del ciclo anterior (31 días vividos vs 30 del anterior)", () => {
    // 2026-12-20→2027-01-19 tiene 31 días; el ciclo previo (20 nov→19 dic) 30.
    expect(
      comparablePrevWindow({ type: "range", from: "2026-12-20", to: "2027-01-19" }, "2027-01-19")
    ).toEqual({ from: "2026-11-20", to: "2026-12-19" });
  });

  it("periodo pasado (today > to) devuelve el ciclo anterior completo", () => {
    expect(
      comparablePrevWindow({ type: "range", from: "2026-10-20", to: "2026-11-19" }, "2026-12-11")
    ).toEqual({ from: "2026-09-20", to: "2026-10-19" });
  });

  it("periodo futuro (today < from) devuelve null y se oculta el delta", () => {
    expect(
      comparablePrevWindow({ type: "range", from: "2026-12-20", to: "2027-01-19" }, "2026-12-11")
    ).toBeNull();
  });
});

describe("comparablePrevWindow · mes calendario", () => {
  it("día 1 compara contra el día 1 del mes anterior", () => {
    expect(comparablePrevWindow({ type: "month", month: "2026-12" }, "2026-12-01")).toEqual({
      from: "2026-11-01",
      to: "2026-11-01",
    });
  });

  it("mes de 31 días vs mes anterior de 30: clampea al 30", () => {
    expect(comparablePrevWindow({ type: "month", month: "2026-05" }, "2026-05-31")).toEqual({
      from: "2026-04-01",
      to: "2026-04-30",
    });
  });

  it("mes pasado devuelve el mes anterior completo", () => {
    expect(comparablePrevWindow({ type: "month", month: "2026-10" }, "2026-12-11")).toEqual({
      from: "2026-09-01",
      to: "2026-09-30",
    });
  });

  it("mes futuro devuelve null", () => {
    expect(comparablePrevWindow({ type: "month", month: "2027-01" }, "2026-12-11")).toBeNull();
  });
});
