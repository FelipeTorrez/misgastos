import { confidenceBand, needsAudit } from "./classification";

export interface AuditTx {
  source?: string | null;
  classification_source?: string | null;
  confidence?: number | null;
  status?: string | null;
}

export interface ClassificationAudit {
  total: number;
  ai: number;
  rule: number;
  aiCache: number;
  fallback: number;
  sinClasificar: number;
  bajaConfianza: number;
  requierenRevision: number;
}

/** Sources que cuentan como clasificación "válida"; todo lo demás cae en sinClasificar. */
const CONOCIDOS = new Set(["ai", "ai_cache", "rule", "fallback", "manual"]);

/** Estados terminales: la fila ya se resolvió sola, no infla la cola de revisión. */
const RESUELTAS = new Set(["duplicate", "ignored"]);

/** El usuario ya cerró la fila (PATCH la marca corrected/confirmed). */
function resueltaPorUsuario(tx: AuditTx): boolean {
  return tx?.status === "corrected" || tx?.status === "confirmed";
}

/** Ya resuelta sola (duplicate/ignored) o por el usuario (corrected/confirmed). */
function resuelta(tx: AuditTx): boolean {
  return (typeof tx?.status === "string" && RESUELTAS.has(tx.status)) || resueltaPorUsuario(tx);
}

/**
 * Predicado único de revisión: lo usan tanto la tarjeta (requierenRevision)
 * como la cola (reviewQueue) para que no puedan contradecirse.
 * Entra una tx con source no fiable (needsAudit), confianza baja o status
 * pending_review (la ingesta puede mandar a revisión sin bajar confidence).
 * Quedan fuera duplicate/ignored y corrected/confirmed.
 */
export function entraEnRevision(tx: AuditTx): boolean {
  if (resuelta(tx)) return false;
  const n = norm(tx);
  return (
    needsAudit(n) ||
    confidenceBand(n.confidence) === "baja" ||
    tx?.status === "pending_review"
  );
}

function norm(tx: AuditTx): { source?: string | null; confidence?: number | null } {
  return {
    source: tx?.source ?? tx?.classification_source ?? null,
    confidence: tx?.confidence ?? null,
  };
}

/**
 * Agregado de procedencia de la clasificación.
 * Reusa needsAudit/confidenceBand de classification.ts.
 * sinClasificar incluye null y cualquier source desconocido (parser, ai_error, ...).
 * requierenRevision usa entraEnRevision(): source no fiable, confianza baja o
 * status pending_review, excluyendo duplicate/ignored (ya resueltas solas) y
 * corrected/confirmed (el usuario ya las corrigió).
 */
export function classificationAudit(txs: AuditTx[]): ClassificationAudit {
  const list = Array.isArray(txs) ? txs : [];
  let ai = 0;
  let rule = 0;
  let aiCache = 0;
  let fallback = 0;
  let sinClasificar = 0;
  let bajaConfianza = 0;
  let requierenRevision = 0;

  for (const t of list) {
    const n = norm(t);
    const src = n.source ?? null;
    if (src === "ai") ai++;
    else if (src === "rule") rule++;
    else if (src === "ai_cache") aiCache++;
    else if (src === "fallback") fallback++;
    if (!src || !CONOCIDOS.has(src)) sinClasificar++;
    if (confidenceBand(n.confidence) === "baja") bajaConfianza++;
    // Mismo predicado que la cola: pending_review cuenta aunque source sea ai
    // con confianza alta (la ingesta puede mandar a revisión sin bajar confidence).
    if (entraEnRevision(t)) requierenRevision++;
  }

  return {
    total: list.length,
    ai,
    rule,
    aiCache,
    fallback,
    sinClasificar,
    bajaConfianza,
    requierenRevision,
  };
}

export interface AuditBuckets {
  pctIA: number;
  reglas: number;
  manual: number;
  sinClasificar: number;
  revisar: number;
  total: number;
}

/**
 * Buckets listos para la tarjeta de calidad. Cada tx cae en exactamente uno:
 * ai/ai_cache → IA, rule → reglas, manual → manual, fallback/sinClasificar → resto.
 * manual es el residuo para no alterar la forma de ClassificationAudit.
 */
export function auditBuckets(a: ClassificationAudit): AuditBuckets {
  const porIA = a.ai + a.aiCache;
  const manual = Math.max(0, a.total - porIA - a.rule - a.fallback - a.sinClasificar);
  return {
    pctIA: a.total > 0 ? Math.round((porIA / a.total) * 100) : 0,
    reglas: a.rule,
    manual,
    sinClasificar: a.sinClasificar,
    revisar: a.requierenRevision,
    total: a.total,
  };
}

/**
 * Cola de revisión: lo que la IA clasificó dudoso.
 * Usa el mismo predicado que la tarjeta (entraEnRevision): source no fiable,
 * confianza baja o status pending_review; sin duplicate/ignored ni
 * corrected/confirmed. Ordenado por confianza ascendente (null/ausente primero).
 */
export function reviewQueue<T extends AuditTx>(txs: T[]): { items: T[]; count: number } {
  const list = Array.isArray(txs) ? txs : [];
  const items = list.filter(entraEnRevision);
  items.sort((a, b) => {
    const ca = norm(a).confidence;
    const cb = norm(b).confidence;
    const va = typeof ca === "number" && Number.isFinite(ca) ? ca : -1;
    const vb = typeof cb === "number" && Number.isFinite(cb) ? cb : -1;
    return va - vb;
  });
  return { items, count: items.length };
}
