import { describe, expect, it, vi } from "vitest";
import {
  confirmDelete,
  deleteMessage,
  DELETE_CANCEL_LABEL,
  DELETE_CONFIRM_LABEL,
  DELETE_WARNING,
  type AlertButtonSpec,
  type AlertFn,
} from "./confirmDelete";

function fakeAlert() {
  const calls: Array<{ title: string; message: string; buttons: AlertButtonSpec[] }> = [];
  const alert: AlertFn = (title, message, buttons) => {
    calls.push({ title, message, buttons });
  };
  return { alert, calls };
}

describe("deleteMessage", () => {
  it("muestra comercio y monto con la advertencia", () => {
    expect(deleteMessage("Jumbo · $79.990")).toBe(`Jumbo · $79.990\n\n${DELETE_WARNING}`);
  });
});

describe("confirmDelete", () => {
  it("cancelar NO borra", () => {
    const remove = vi.fn();
    const { alert, calls } = fakeAlert();

    confirmDelete({ title: "Eliminar movimiento", label: "Jumbo · $79.990", alert, remove });
    expect(calls).toHaveLength(1);
    expect(calls[0].title).toBe("Eliminar movimiento");
    expect(calls[0].message).toContain("Jumbo · $79.990");
    expect(calls[0].message).toContain(DELETE_WARNING);

    const cancel = calls[0].buttons.find(b => b.text === DELETE_CANCEL_LABEL);
    expect(cancel?.style).toBe("cancel");
    cancel?.onPress?.();
    expect(remove).not.toHaveBeenCalled();
  });

  it("confirmar borra una sola vez", () => {
    const remove = vi.fn();
    const { alert, calls } = fakeAlert();

    confirmDelete({ title: "Eliminar límite", label: "Comida · $200.000", alert, remove });

    const confirm = calls[0].buttons.find(b => b.text === DELETE_CONFIRM_LABEL);
    expect(confirm?.style).toBe("destructive");
    confirm?.onPress?.();
    expect(remove).toHaveBeenCalledTimes(1);
  });
});
