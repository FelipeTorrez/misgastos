import { describe, expect, it } from "vitest";
import { connectionMode, healthBadge } from "./healthBadge";

describe("healthBadge", () => {
  it("status ok → Conectado verde sin detalle", () => {
    const b = healthBadge({
      status: "ok",
      version: "0.4.1-finan",
      phase: "Agente Financiero Finan (promo-hardening)",
      schema: { ok: true, missing: [] },
      config: { missing: [], placeholder: [] },
    });
    expect(b.label).toBe("Conectado");
    expect(b.tone).toBe("ok");
    expect(b.detail).toBeNull();
  });

  it("degraded por schema.missing → nombra la columna (caso transactions.metadata)", () => {
    const b = healthBadge({
      status: "degraded",
      schema: { ok: false, missing: ["transactions.metadata"] },
      config: { missing: [], placeholder: [] },
    });
    expect(b.label).toBe("Degradado");
    expect(b.tone).toBe("degraded");
    expect(b.detail).toBe("transactions.metadata");
  });

  it("degraded por config.placeholder → nombra la variable", () => {
    const b = healthBadge({
      status: "degraded",
      schema: { ok: true, missing: [] },
      config: { missing: [], placeholder: ["SUPABASE_SERVICE_ROLE_KEY"] },
    });
    expect(b.tone).toBe("degraded");
    expect(b.detail).toBe("SUPABASE_SERVICE_ROLE_KEY");
  });

  it("degraded por schema.unchecked → NO es ok (no se pudo verificar)", () => {
    const b = healthBadge({
      status: "degraded",
      schema: { ok: false, missing: [], unchecked: ["transactions.dedup_key"] },
      config: { missing: [], placeholder: [] },
    });
    expect(b.label).toBe("Degradado");
    expect(b.tone).toBe("degraded");
    expect(b.detail).toBe("transactions.dedup_key");
  });

  it("degraded muestra como máximo 3 nombres", () => {
    const b = healthBadge({
      status: "degraded",
      schema: { ok: false, missing: ["a.x", "b.y"], unchecked: ["c.z"] },
      config: { missing: ["D"], placeholder: ["E"] },
    });
    // Orden: schema.missing → config.missing → config.placeholder → schema.unchecked.
    expect(b.detail).toBe("a.x, b.y, D");
  });

  it("objeto vacío → no se asume sano (unknown)", () => {
    const b = healthBadge({});
    expect(b.label).toBe("Verificando...");
    expect(b.tone).toBe("unknown");
    expect(b.detail).toBeNull();
  });

  it("sin respuesta todavía → Verificando...", () => {
    expect(healthBadge(null)).toEqual({ label: "Verificando...", tone: "unknown", detail: null });
    expect(healthBadge(undefined).tone).toBe("unknown");
  });
});

describe("connectionMode", () => {
  it("mode mock → Mock (sin Supabase)", () => {
    const m = connectionMode({ mode: "mock" });
    expect(m.label).toBe("Mock (sin Supabase)");
    expect(m.mode).toBe("mock");
  });

  it("mode supabase → Supabase", () => {
    const m = connectionMode({ mode: "supabase" });
    expect(m.label).toBe("Supabase");
    expect(m.mode).toBe("supabase");
  });

  it("sin mode (backend viejo) → — , no se adivina por phase", () => {
    // phase con "mock" ya no debe influir: el campo es la única fuente.
    expect(connectionMode({ phase: "mock", status: "ok" }).label).toBe("—");
    expect(connectionMode({ phase: "Agente Financiero Finan (promo-hardening)" }).label).toBe("—");
    expect(connectionMode({}).mode).toBe("unknown");
    expect(connectionMode(null).label).toBe("—");
    expect(connectionMode(undefined).mode).toBe("unknown");
  });
});
