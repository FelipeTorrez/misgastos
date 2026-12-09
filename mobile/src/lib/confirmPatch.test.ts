import { describe, expect, it } from "vitest";
import { patchOutcome } from "./confirmPatch";

describe("patchOutcome", () => {
  it("200 → ok", () => {
    expect(patchOutcome(new Response(null, { status: 200 }))).toBe("ok");
  });

  it("503 (base caída) → failed", () => {
    expect(patchOutcome(new Response(null, { status: 503 }))).toBe("failed");
  });

  it("rechazo de red (fetch → null) → failed", () => {
    expect(patchOutcome(null)).toBe("failed");
  });
});
