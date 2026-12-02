import { describe, expect, it } from "vitest";
import { auditBuckets, classificationAudit, reviewQueue } from "./audit";

describe("classificationAudit", () => {
  it("mezcla de sources y confidences", () => {
    const txs = [
      { source: "ai", confidence: 0.95 },
      { source: "ai", confidence: 0.7 },
      { source: "ai_cache", confidence: 0.95 },
      { source: "rule", confidence: 1 },
      { source: "fallback", confidence: null },
      { source: "ai_error", confidence: 0.4 },
    ];
    const a = classificationAudit(txs);
    expect(a.total).toBe(6);
    expect(a.ai).toBe(2);
    expect(a.aiCache).toBe(1);
    expect(a.rule).toBe(1);
    expect(a.fallback).toBe(1);
    expect(a.sinClasificar).toBe(1);
    expect(a.bajaConfianza).toBe(1);
    expect(a.requierenRevision).toBe(2);
  });

  it("lista vacía → todo en cero", () => {
    expect(classificationAudit([])).toEqual({
      total: 0,
      ai: 0,
      rule: 0,
      aiCache: 0,
      fallback: 0,
      sinClasificar: 0,
      bajaConfianza: 0,
      requierenRevision: 0,
    });
  });

  it("acepta classification_source como alias de source", () => {
    const a = classificationAudit([
      { classification_source: "ai", confidence: 0.95 },
      { classification_source: "fallback", confidence: null },
    ]);
    expect(a.total).toBe(2);
    expect(a.ai).toBe(1);
    expect(a.fallback).toBe(1);
    expect(a.requierenRevision).toBe(1);
  });

  it("manual no cuenta como sinClasificar ni como requieren revisión", () => {
    const a = classificationAudit([
      { source: "manual", confidence: 1 },
      { source: "ai_error", confidence: null },
    ]);
    expect(a.total).toBe(2);
    expect(a.sinClasificar).toBe(1);
    expect(a.requierenRevision).toBe(1);
  });

  it("source desconocido (parser) cae en sinClasificar", () => {
    const a = classificationAudit([
      { source: "parser", confidence: null },
      { source: "desconocido", confidence: 0.9 },
      { source: null, confidence: null },
    ]);
    expect(a.total).toBe(3);
    expect(a.sinClasificar).toBe(3);
  });

  it("ai confiada con status pending_review sí requiere revisión", () => {
    const txs = [
      { source: "ai", confidence: 0.95 },
      { source: "ai", confidence: 0.95, status: "pending_review" },
    ];
    const a = classificationAudit(txs);
    expect(a.ai).toBe(2);
    expect(a.requierenRevision).toBe(1);
    // Los buckets siguen cerrando: pending_review no altera el reparto.
    const b = auditBuckets(a);
    expect(b.total).toBe(2);
    expect(b.pctIA).toBe(100);
    expect(a.ai + a.aiCache + a.rule + a.fallback + b.manual + b.sinClasificar).toBe(b.total);
  });

  it("status duplicate/ignored no inflan requierenRevision", () => {
    const a = classificationAudit([
      { source: "parser", confidence: null, status: "duplicate" },
      { source: "parser", confidence: null, status: "ignored" },
      { source: "ai", confidence: 0.95, status: "pending_review" },
    ]);
    expect(a.total).toBe(3);
    expect(a.requierenRevision).toBe(1);
  });

  it("fallback corregido no sigue contando en requierenRevision", () => {
    const corregido = [{ source: "fallback", confidence: null, status: "corrected" }];
    const a = classificationAudit(corregido);
    expect(a.requierenRevision).toBe(0);
    // La tarjeta y la cola dejan de contradecirse sobre el mismo array.
    expect(reviewQueue(corregido).count).toBe(0);
    // El reparto histórico no cambia: el corregido sigue en su bucket.
    expect(a.fallback).toBe(1);
    expect(auditBuckets(a).revisar).toBe(0);

    const txs = [
      { source: "fallback", confidence: null, status: "corrected" },
      { source: "fallback", confidence: null, status: "confirmed" },
      { source: "fallback", confidence: 0.3, status: "pending_review" },
    ];
    const b = auditBuckets(classificationAudit(txs));
    expect(b.revisar).toBe(1);
    expect(b.total).toBe(3);
    const agg = classificationAudit(txs);
    expect(agg.ai + agg.aiCache + agg.rule + agg.fallback + b.manual + b.sinClasificar).toBe(
      b.total,
    );
  });
});

describe("auditBuckets", () => {
  it("5 txs mixtas → buckets coherentes y suma = total", () => {
    const a = classificationAudit([
      { source: "ai", confidence: 0.95 },
      { source: "rule", confidence: 1 },
      { source: "manual", confidence: 1 },
      { source: "fallback", confidence: null },
      { source: "parser", confidence: null },
    ]);
    const b = auditBuckets(a);
    expect(b.total).toBe(5);
    expect(b.pctIA).toBe(20);
    expect(b.reglas).toBe(1);
    expect(b.manual).toBe(1);
    expect(b.sinClasificar).toBe(1);
    expect(a.ai + a.aiCache + a.rule + a.fallback + b.manual + b.sinClasificar).toBe(b.total);
  });

  it("lista vacía → pctIA 0 sin división por cero", () => {
    expect(auditBuckets(classificationAudit([]))).toEqual({
      pctIA: 0,
      reglas: 0,
      manual: 0,
      sinClasificar: 0,
      revisar: 0,
      total: 0,
    });
  });
});

describe("reviewQueue", () => {
  it("fallback 0.4 → incluida; ai 0.95 → no", () => {
    const { items, count } = reviewQueue([
      { source: "fallback", confidence: 0.4 },
      { source: "ai", confidence: 0.95 },
    ]);
    expect(count).toBe(1);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ source: "fallback" });
  });

  it("ai_error/null → incluida; ai baja confianza → incluida", () => {
    const { items, count } = reviewQueue([
      { source: "ai_error", confidence: null },
      { source: "ai", confidence: 0.5 },
      { source: "rule", confidence: 1 },
    ]);
    expect(count).toBe(2);
    expect(items.map((t) => t.source).sort()).toEqual(["ai", "ai_error"]);
  });

  it("ordena por confianza ascendente, null primero", () => {
    const { items } = reviewQueue([
      { source: "fallback", confidence: 0.5 },
      { source: "ai_error", confidence: null },
      { source: "ai", confidence: 0.4 },
    ]);
    expect(items.map((t) => t.confidence)).toEqual([null, 0.4, 0.5]);
  });

  it("acepta classification_source como alias", () => {
    const { count } = reviewQueue([
      { classification_source: "fallback", confidence: null },
      { classification_source: "ai", confidence: 0.95 },
    ]);
    expect(count).toBe(1);
  });

  it("ignora txs ya resueltas (status corrected/confirmed)", () => {
    const { items, count } = reviewQueue([
      { source: "fallback", confidence: null, status: "corrected" },
      { source: "fallback", confidence: null, status: "confirmed" },
      { source: "fallback", confidence: null, status: "pending_review" },
    ]);
    expect(count).toBe(1);
    expect(items[0].status).toBe("pending_review");
  });

  it("ai 0.95 pending_review entra en la cola igual que en la tarjeta", () => {
    const txs = [{ source: "ai", confidence: 0.95, status: "pending_review" }];
    expect(classificationAudit(txs).requierenRevision).toBe(1);
    expect(reviewQueue(txs).count).toBe(1);
    // Control: confirmada con la misma confianza sigue fuera de ambos.
    const confirmada = [{ source: "ai", confidence: 0.95, status: "confirmed" }];
    expect(classificationAudit(confirmada).requierenRevision).toBe(0);
    expect(reviewQueue(confirmada).count).toBe(0);
  });
});
