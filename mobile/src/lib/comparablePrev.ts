/**
 * Ventana comparable del periodo anterior: mismo tramo transcurrido, no el
 * periodo anterior completo. Comparar 22 días de gasto contra 31 subestima
 * el gasto actual; aquí se recorta el periodo previo a los días ya vividos.
 *
 * Todo en "YYYY-MM-DD".
 */

import { DateRange, cycleDays, daysInMonth, prevRange, shiftDays, shiftMonthStable } from "./billingCycle";

export type ComparablePeriod =
  | { type: "month"; month: string }
  | { type: "range"; from: string; to: string };

function ymdToMs(ymd: string): number {
  const [y, m, d] = ymd.split("-").map(Number);
  return Date.UTC(y!, m! - 1, d!);
}

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Devuelve el tramo del periodo anterior comparable con el ya transcurrido:
 * - `today < from` (periodo futuro): null → se oculta el delta.
 * - `today > to` (periodo pasado): periodo anterior completo.
 * - hoy dentro del periodo: periodo anterior recortado a los mismos días.
 */
export function comparablePrevWindow(period: ComparablePeriod, today: string): DateRange | null {
  const todayMs = ymdToMs(today);
  if (!Number.isFinite(todayMs)) return null;

  if (period.type === "range") {
    const { from, to } = period;
    const fromMs = ymdToMs(from);
    const toMs = ymdToMs(to);
    if (!Number.isFinite(fromMs) || !Number.isFinite(toMs) || toMs < fromMs) return null;

    const prev = prevRange(from, to);
    if (todayMs < fromMs) return null;
    if (todayMs > toMs) return prev;

    // Mismos días transcurridos, clampeados al largo del ciclo anterior.
    const elapsed = cycleDays(from, today);
    const prevTo = shiftDays(prev.from, elapsed - 1);
    return { from: prev.from, to: ymdToMs(prevTo) < ymdToMs(prev.to) ? prevTo : prev.to };
  }

  const [y, m] = period.month.split("-").map(Number);
  if (!Number.isFinite(y) || !Number.isFinite(m)) return null;

  const from = `${period.month}-01`;
  const to = `${period.month}-${pad(daysInMonth(y!, m!))}`;
  const fromMs = ymdToMs(from);
  const toMs = ymdToMs(to);
  if (!Number.isFinite(fromMs) || !Number.isFinite(toMs) || toMs < fromMs) return null;

  const prevFrom = shiftMonthStable(from, -1);
  if (todayMs < fromMs) return null;
  if (todayMs > toMs) return { from: prevFrom, to: shiftMonthStable(to, -1) };

  // Mes anterior, mismo día clampeado a su último día (31 → 30, 31 → 28/29).
  const day = Number(today.slice(8, 10));
  return { from: prevFrom, to: shiftMonthStable(`${period.month}-${pad(day)}`, -1) };
}
