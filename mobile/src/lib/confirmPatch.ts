/**
 * Resultado de un PATCH de confirmación. `fetch` no lanza con 4xx/5xx: hay que
 * mirar `res.ok` o la UI finge que guardó (chip "Confirmado" con la base caída).
 * `null` = el fetch se rechazó (sin red, DNS, timeout).
 */
export type PatchOutcome = "ok" | "failed";

export function patchOutcome(res: Response | null): PatchOutcome {
  return res !== null && res.ok ? "ok" : "failed";
}
