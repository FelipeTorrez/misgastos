import { describe, it, expect, vi, afterEach } from "vitest";
import { checkEnv } from "../src/lib/env.js";

describe("checkEnv — validación de entorno en producción", () => {
  it("production sin key → missing SUPABASE_SERVICE_ROLE_KEY", () => {
    const res = checkEnv({ NODE_ENV: "production", SUPABASE_URL: "https://x.supabase.co" });
    expect(res.missing).toEqual(["SUPABASE_SERVICE_ROLE_KEY"]);
    expect(res.placeholder).toEqual([]);
  });

  it("production con placeholder → placeholder SUPABASE_SERVICE_ROLE_KEY", () => {
    const res = checkEnv({
      NODE_ENV: "production",
      SUPABASE_URL: "https://x.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "service_role_key",
    });
    expect(res.missing).toEqual([]);
    expect(res.placeholder).toEqual(["SUPABASE_SERVICE_ROLE_KEY"]);
  });

  it("development sin key → vacío (no bloquea dev)", () => {
    const res = checkEnv({ NODE_ENV: "development" });
    expect(res).toEqual({ missing: [], placeholder: [], warnings: [] });
  });

  it("production con key real → vacío", () => {
    const res = checkEnv({
      NODE_ENV: "production",
      SUPABASE_URL: "https://x.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "eyJhbGciOiJIUzI1NiJ9.real.signature",
      GROQ_API_KEY: "gsk_real",
    });
    expect(res).toEqual({ missing: [], placeholder: [], warnings: [] });
  });

  it("production sin GROQ_API_KEY → warning de IA en mock (no es missing)", () => {
    const res = checkEnv({
      NODE_ENV: "production",
      SUPABASE_URL: "https://x.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "eyJhbGciOiJIUzI1NiJ9.real.signature",
      GROQ_API_KEY: "",
    });
    expect(res.warnings).toHaveLength(1);
    expect(res.warnings[0]).toContain("GROQ_API_KEY");
    expect(res.warnings[0]).toContain("mock");
    expect(res.missing).toEqual([]);
    expect(res.placeholder).toEqual([]);
  });

  it("development sin GROQ_API_KEY → sin warnings (IA mock es normal en dev)", () => {
    const res = checkEnv({ NODE_ENV: "development" });
    expect(res.warnings).toEqual([]);
  });
});

describe("supabase.ts — una variable vacía no rompe el import", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("SUPABASE_SERVICE_ROLE_KEY='' en production → checkEnv la reporta y el import no lanza", async () => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SUPABASE_URL", "https://x.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");

    const res = checkEnv();
    expect(res.missing).toEqual(["SUPABASE_SERVICE_ROLE_KEY"]);

    const mod = await import("../src/lib/supabase.js");
    expect(mod.supabase).toBeDefined();
  });

  it("SUPABASE_URL='' y key='' en production → el import no lanza", async () => {
    vi.resetModules();
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "");

    const mod = await import("../src/lib/supabase.js");
    expect(mod.supabase).toBeDefined();
    expect(mod.isMockMode).toBe(true);
  });
});
