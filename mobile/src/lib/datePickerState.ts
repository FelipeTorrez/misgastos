/**
 * Estado inicial del DateRangePicker ("YYYY-MM-DD").
 * Función pura para poder re-sincronizarla cada vez que el Sheet se abre:
 * el componente está siempre montado (App.tsx), así que el useState inicial
 * se leía una sola vez y el calendario reabría con el rango viejo.
 */
import type { DateRange } from "./billingCycle";

export type PickerState = {
  month: string;
  start: string | null;
  end: string | null;
};

export function pickerState(initial: DateRange | null | undefined, todayISO: string): PickerState {
  const from = initial?.from ?? null;
  const to = initial?.to ?? null;
  return {
    month: from ? from.slice(0, 7) : todayISO.slice(0, 7),
    start: from,
    end: from ? to : null,
  };
}
