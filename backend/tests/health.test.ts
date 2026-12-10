import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

/**
 * `/health` tiene que publicar el modo de conexión (`mode`). Mobile lo usa en
 * Config porque inferirlo de `phase` era imposible: ese texto nunca dice
 * "mock" y la pantalla afirmaba "Supabase real" incluso en mock mode.
 *
 * El test fuerza el escenario "sin SUPABASE_URL" antes de importar app: en una
 * máquina con backend/.env el isMockMode real dependería del entorno del dev.
 * dotenv no pisa variables ya presentes (aunque estén vacías), así que el
 * stub sobrevive al `import "dotenv/config"` de index.ts.
 */
let app: any;

beforeAll(async () => {
  vi.stubEnv("SUPABASE_URL", "");
  vi.stubEnv("GROQ_API_KEY", "");
  vi.resetModules();
  const mod = await import("../src/index.js");
  app = mod.default;
});

afterAll(async () => {
  await app?.close();
  vi.unstubAllEnvs();
});

describe("GET /health", () => {
  it("sin SUPABASE_URL → mode 'mock' (no hay base real)", async () => {
    const res = await app.inject({ method: "GET", url: "/health" });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.mode).toBe("mock");
  });

  it("sin GROQ_API_KEY → ai.provider 'mock'", async () => {
    const res = await app.inject({ method: "GET", url: "/health" });
    expect(res.json().ai.provider).toBe("mock");
  });
});
