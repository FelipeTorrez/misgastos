import { daysInMonth } from "./billingCycle";

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Fecha escrita a mano en el modal de movimiento → "YYYY-MM-DD" (día de pared).
 *
 * Acepta:
 * - "DD-MM" / "D-M"        → año de `today`
 * - "YYYY-MM-DD" (también "YYYY-M-D")
 *
 * Valida calendario real (31-02 y bisiestos con `daysInMonth`) y rechaza
 * fechas futuras respecto de `today` (comparación de strings ya normalizados).
 * Devuelve null si la entrada no es una fecha válida. Cadena vacía → null:
 * el llamador decide usar hoy (ver AddMoveModal).
 */
export function parseManualDate(input: string, today: Date = new Date()): string | null {
  if (Number.isNaN(today.getTime())) return null;
  const raw = input.trim();
  if (!raw) return null;

  let year: number;
  let month: number;
  let day: number;

  const dm = /^(\d{1,2})-(\d{1,2})$/.exec(raw);
  const ymd = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(raw);
  if (dm) {
    year = today.getFullYear();
    day = Number(dm[1]);
    month = Number(dm[2]);
  } else if (ymd) {
    year = Number(ymd[1]);
    month = Number(ymd[2]);
    day = Number(ymd[3]);
  } else {
    return null;
  }

  // Date.UTC interpreta 0..99 como 1900+; exigimos años de 4 dígitos reales.
  if (year < 1900 || month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;

  const result = `${year}-${pad(month)}-${pad(day)}`;
  const todayYmd = `${today.getFullYear()}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}`;
  if (result > todayYmd) return null;

  return result;
}
