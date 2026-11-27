import { describe, it, expect } from "vitest";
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
    expect(res).toEqual({ missing: [], placeholder: [] });
  });

  it("production con key real → vacío", () => {
    const res = checkEnv({
      NODE_ENV: "production",
      SUPABASE_URL: "https://x.supabase.co",
      SUPABASE_SERVICE_ROLE_KEY: "eyJhbGciOiJIUzI1NiJ9.real.signature",
    });
    expect(res).toEqual({ missing: [], placeholder: [] });
  });
});
