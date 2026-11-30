/**
 * Decisión del gesto de swipe para revelar el botón de borrar.
 *
 * El swipe NO borra: solo abre/cierra la fila. El borrado requiere tocar el
 * botón rojo y luego confirmar en el Alert. Separar ambos gestos evita que un
 * roce horizontal elimine un movimiento real.
 */

/** Ancho revelado del botón "Borrar" (px). */
export const SWIPE_OPEN_WIDTH = 90;
/** Arrastre mínimo a la izquierda para dejar la fila abierta. */
export const SWIPE_OPEN_AT = 60;
/** Desplazamiento mínimo para que la fila capture el gesto. */
export const SWIPE_CAPTURE_MIN = 8;
/**
 * El dedo casi nunca se mueve en horizontal perfecto: toleramos componente
 * vertical mientras el movimiento siga siendo mayormente horizontal.
 */
export const SWIPE_CAPTURE_RATIO = 0.6;
/** Arrastre a la derecha (con la fila abierta) que la cierra. */
export const SWIPE_CLOSE_AT = 20;

export type SwipeDecision = "reveal" | "close" | "none";

/**
 * ¿La fila debe capturar el gesto o dejar que la lista scrollee?
 * Compatible con scroll vertical: si el movimiento es mayormente vertical,
 * devuelve false.
 */
export function shouldCaptureSwipe(dx: number, dy: number): boolean {
  return Math.abs(dx) > SWIPE_CAPTURE_MIN && Math.abs(dx) > Math.abs(dy) * SWIPE_CAPTURE_RATIO;
}

/**
 * Qué hacer al soltar el dedo. `open` indica si la fila ya estaba abierta.
 * - "reveal": dejar/mantener la fila abierta mostrando "Borrar".
 * - "close": volver a la posición cerrada.
 * - "none": el gesto fue vertical; no es un swipe (la lista sigue scrolleando).
 */
export function swipeDecision(dx: number, dy = 0, open = false): SwipeDecision {
  if (!shouldCaptureSwipe(dx, dy)) return "none";
  if (open) return dx >= SWIPE_CLOSE_AT ? "close" : "reveal";
  return dx <= -SWIPE_OPEN_AT ? "reveal" : "close";
}
