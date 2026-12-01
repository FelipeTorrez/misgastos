import { describe, expect, it } from "vitest";
import { confidenceBand, needsAudit, provenanceLabel, ruleProvenance, saveIntent } from "./classification";

describe("provenanceLabel", () => {
  it("ai 0.95 → 'IA 95%'", () => {
    expect(provenanceLabel({ source: "ai", confidence: 0.95 })).toBe("IA 95%");
  });

  it("fallback sin confianza → 'Respaldo sin IA'", () => {
    expect(provenanceLabel({ source: "fallback", confidence: null })).toBe("Respaldo sin IA");
  });

  it("rule sin confidence → 'Regla'", () => {
    expect(provenanceLabel({ source: "rule" })).toBe("Regla");
  });

  it("rule con confidence 1 → 'Regla' sin porcentaje", () => {
    expect(provenanceLabel({ source: "rule", confidence: 1 })).toBe("Regla");
  });

  it("confidence null no agrega porcentaje", () => {
    expect(provenanceLabel({ source: "ai", confidence: null })).toBe("IA");
  });

  it("manual con confidence 1 → 'Manual' sin porcentaje", () => {
    expect(provenanceLabel({ source: "manual", confidence: 1 })).toBe("Manual");
  });
});

describe("needsAudit", () => {
  it("ai/rule/ai_cache no necesitan auditoría", () => {
    expect(needsAudit({ source: "ai", confidence: 0.95 })).toBe(false);
    expect(needsAudit({ source: "rule" })).toBe(false);
    expect(needsAudit({ source: "ai_cache", confidence: 0.92 })).toBe(false);
  });

  it("manual no necesita auditoría (lo escribió el usuario)", () => {
    expect(needsAudit({ source: "manual" })).toBe(false);
    expect(needsAudit({ source: "manual", confidence: 1 })).toBe(false);
  });

  it("fallback necesita auditoría", () => {
    expect(needsAudit({ source: "fallback", confidence: null })).toBe(true);
  });
});

describe("confidenceBand", () => {
  it("bandas >=0.85 alta, 0.60-0.85 media, <0.60 baja", () => {
    expect(confidenceBand(0.95)).toBe("alta");
    expect(confidenceBand(0.7)).toBe("media");
    expect(confidenceBand(0.4)).toBe("baja");
    expect(confidenceBand(null)).toBe(null);
  });
});

describe("ruleProvenance", () => {
  it("devuelve el comercio de la regla que clasificó el gasto", () => {
    expect(ruleProvenance({
      source: "rule",
      metadata: { matched_rule: { id: "rule-jumbo", merchant_normalized: "jumbo" } },
    })).toBe("jumbo");
  });

  it("null sin metadata, sin matched_rule o con comercio vacío", () => {
    expect(ruleProvenance({ source: "ai", confidence: 0.95 })).toBe(null);
    expect(ruleProvenance({ metadata: null })).toBe(null);
    expect(ruleProvenance({ metadata: { matched_rule: null } })).toBe(null);
    expect(ruleProvenance({ metadata: { matched_rule: { merchant_normalized: "  " } } })).toBe(null);
  });
});

describe("saveIntent", () => {
  const tx = { category_id: "cat-a" };

  it("misma categoría sin preferencia → noop", () => {
    expect(saveIntent(tx, "cat-a", false)).toBe("noop");
  });

  it("misma categoría con preferencia → rule_only", () => {
    expect(saveIntent(tx, "cat-a", true)).toBe("rule_only");
  });

  it("categoría distinta → change", () => {
    expect(saveIntent(tx, "cat-b", false)).toBe("change");
    expect(saveIntent(tx, "cat-b", true)).toBe("change");
  });

  it("categoría previa null → change aunque se elija la misma", () => {
    expect(saveIntent({ category_id: null }, null, false)).toBe("change");
    expect(saveIntent({}, null, true)).toBe("change");
    expect(saveIntent(null, null, false)).toBe("change");
  });
});
