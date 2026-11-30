import { describe, expect, it } from "vitest";
import { shouldCaptureSwipe, swipeDecision, SWIPE_OPEN_AT, SWIPE_OPEN_WIDTH } from "./swipeDecision";

describe("shouldCaptureSwipe", () => {
  it("captura un arrastre horizontal claro", () => {
    expect(shouldCaptureSwipe(-40, 5)).toBe(true);
  });

  it("tolera componente vertical mientras siga siendo horizontal", () => {
    // antes exigía |dx| > |dy| estricto: 40 vs 50 fallaba
    expect(shouldCaptureSwipe(-40, 50)).toBe(true);
  });

  it("no captura movimientos mayormente verticales (scroll de la lista)", () => {
    expect(shouldCaptureSwipe(-10, 40)).toBe(false);
    expect(shouldCaptureSwipe(5, 30)).toBe(false);
  });

  it("no captura roces mínimos", () => {
    expect(shouldCaptureSwipe(-8, 0)).toBe(false);
    expect(shouldCaptureSwipe(0, 0)).toBe(false);
  });
});

describe("swipeDecision", () => {
  it("arrastre suficiente a la izquierda con la fila cerrada → reveal", () => {
    expect(swipeDecision(-SWIPE_OPEN_AT, 0, false)).toBe("reveal");
    expect(swipeDecision(-SWIPE_OPEN_WIDTH, 10, false)).toBe("reveal");
  });

  it("arrastre corto a la izquierda con la fila cerrada → close", () => {
    expect(swipeDecision(-30, 5, false)).toBe("close");
  });

  it("gesto vertical → none (la lista scrollea)", () => {
    expect(swipeDecision(-20, 60, false)).toBe("none");
  });

  it("con la fila abierta, deslizar a la derecha → close", () => {
    expect(swipeDecision(40, 5, true)).toBe("close");
  });

  it("con la fila abierta, un roce a la izquierda la mantiene abierta", () => {
    expect(swipeDecision(-15, 2, true)).toBe("reveal");
  });
});
