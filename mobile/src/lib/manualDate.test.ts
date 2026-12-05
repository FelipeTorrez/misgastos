import { describe, expect, it } from "vitest";
import { parseManualDate } from "./manualDate";

const TODAY = new Date(2026, 11, 5); // sábado 05-12-2026 (hora local)

describe("parseManualDate formatos", () => {
  it("'05-12' usa el año de today", () => {
    expect(parseManualDate("05-12", TODAY)).toBe("2026-12-05");
  });

  it("acepta un dígito por campo", () => {
    expect(parseManualDate("4-12", TODAY)).toBe("2026-12-04");
  });

  it("'2026-12-05' se devuelve normalizado", () => {
    expect(parseManualDate("2026-12-05", TODAY)).toBe("2026-12-05");
  });

  it("ayer y años pasados son válidos", () => {
    expect(parseManualDate("04-12", TODAY)).toBe("2026-12-04");
    expect(parseManualDate("2025-01-01", TODAY)).toBe("2025-01-01");
  });

  it("ignora espacios alrededor", () => {
    expect(parseManualDate(" 05-12 ", TODAY)).toBe("2026-12-05");
  });
});

describe("parseManualDate rechazos", () => {
  it("vacío, basura o formatos incompletos → null", () => {
    expect(parseManualDate("", TODAY)).toBeNull();
    expect(parseManualDate("   ", TODAY)).toBeNull();
    expect(parseManualDate("abc", TODAY)).toBeNull();
    expect(parseManualDate("05/12", TODAY)).toBeNull();
    expect(parseManualDate("2026-12", TODAY)).toBeNull();
    expect(parseManualDate("2026-12-05T10:00:00Z", TODAY)).toBeNull();
  });

  it("calendario real: 31-02 y 30-02 → null", () => {
    expect(parseManualDate("31-02", TODAY)).toBeNull();
    expect(parseManualDate("2026-02-30", TODAY)).toBeNull();
  });

  it("bisiesto: 29-02 válido solo en año bisiesto", () => {
    expect(parseManualDate("2026-02-29", TODAY)).toBeNull();
    expect(parseManualDate("29-02", new Date(2024, 2, 1))).toBe("2024-02-29");
    expect(parseManualDate("2028-02-29", TODAY)).toBeNull(); // existe pero es futura
  });

  it("mes o día fuera de rango → null", () => {
    expect(parseManualDate("00-12", TODAY)).toBeNull();
    expect(parseManualDate("32-12", TODAY)).toBeNull();
    expect(parseManualDate("05-00", TODAY)).toBeNull();
    expect(parseManualDate("05-13", TODAY)).toBeNull();
  });

  it("fechas futuras → null (hoy mismo sí se acepta)", () => {
    expect(parseManualDate("06-12", TODAY)).toBeNull();
    expect(parseManualDate("2026-12-06", TODAY)).toBeNull();
    expect(parseManualDate("2027-01-01", TODAY)).toBeNull();
    expect(parseManualDate("05-12", TODAY)).toBe("2026-12-05");
  });

  it("today inválido → null", () => {
    expect(parseManualDate("05-12", new Date("nope"))).toBeNull();
  });
});
