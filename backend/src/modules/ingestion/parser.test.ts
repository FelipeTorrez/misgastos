import { describe, it, expect } from "vitest";
import { parseEmail, normalizeForAI, __test__ } from "./parser.js";

describe("Phase 3 — Parser §14", () => {
  it("monto $32.990", () => expect(__test__.extractAmount("Compra por $32.990 en Lider")).toBe(32990));
  it("monto $45.000 con punto", () => expect(__test__.extractAmount("Compra por $45.000 en Test")).toBe(45000));
  it("monto $45000 sin punto (bug reportado)", () => expect(__test__.extractAmount("Compra por $45000 en Test")).toBe(45000));
  it("monto $45000 sin $ con Monto:", () => expect(__test__.extractAmount("Monto: $45000")).toBe(45000));
  it("monto $600.000", () => expect(__test__.extractAmount("$600.000")).toBe(600000));
  it("monto $1.000.000", () => expect(__test__.extractAmount("$1.000.000")).toBe(1000000));
  it("monto $250.000", () => expect(__test__.extractAmount("Monto: $250.000")).toBe(250000));
  it("monto con espacio $ 7.490", () => expect(__test__.extractAmount("$ 7.490")).toBe(7490));
  it("fecha 24/08/2026 -> 2026-08-24", () => expect(__test__.extractDate("24/08/2026 15:30")).toBe("2026-08-24"));
  it("fecha 2026-08-24 iso", () => expect(__test__.extractDate("2026-08-24")).toBe("2026-08-24"));
  it("hora 15:30", () => expect(__test__.extractTime("24/08/2026 15:30 hrs")).toBe("15:30"));
  it("banco Santander", () => expect(__test__.extractBank("Santander te informa compra")).toBe("Santander"));
  it("banco BCI", () => expect(__test__.extractBank("BCI: compra aprobada")).toBe("BCI"));
  it("last4 1234", () => expect(__test__.extractLast4("tarjeta terminada en 1234")).toBe("1234"));
  it("last4 ****1234", () => expect(__test__.extractLast4("****1234")).toBe("1234"));
  it("merchant Lider", () => expect(__test__.extractMerchant("Compra por $32.990 en Lider con tarjeta")).toBe("Lider"));
  it("merchant Comercio Jumbo", () => expect(__test__.extractMerchant("comercio: Jumbo")).toBe("Jumbo"));
  it("operation transfer", () => expect(__test__.detectOperation("Transferencia recibida $250.000")).toBe("transfer"));
  it("operation purchase", () => expect(__test__.detectOperation("Compra por $10.000")).toBe("purchase"));

  it("parseEmail completo Lider §37", () => {
    const p = parseEmail("Compra por $32.990 en Lider con tarjeta terminada en 1234 - 24/08/2026 15:30 - Banco Santander");
    expect(p.amount).toBe(32990);
    expect(p.merchant).toBe("Lider");
    expect(p.date).toBe("2026-08-24");
    expect(p.time).toBe("15:30");
    expect(p.bank).toBe("Santander");
    expect(p.last4).toBe("1234");
    expect(p.operation).toBe("purchase");
    expect(p.confidence).toBeGreaterThan(0.8);
  });

  it("parseEmail transferencia", () => {
    const p = parseEmail("Transferencia recibida Monto: $250.000 - 06/08/2026 - BancoEstado");
    expect(p.amount).toBe(250000);
    expect(p.operation).toBe("transfer");
  });

  it("parseEmail sin monto -> null", () => {
    const p = parseEmail("Hola, tu estado de cuenta");
    expect(p.amount).toBeNull();
    expect(p.confidence).toBe(0.5);
  });

  it("normalizeForAI trunca 500 y oculta RUT", () => {
    const raw = "RUT 12.345.678-9 " + "a".repeat(600);
    const n = normalizeForAI(raw);
    expect(n.length).toBeLessThanOrEqual(500);
    expect(n).toContain("[RUT]");
    expect(n).not.toContain("12.345.678-9");
  });

  // Muestras REALES de producción (Google Wallet, sender com.google.android.apps.walletnfcrel).
  // Ojo: el espacio después de CLP es NO SEPARABLE (\u00a0) en la mayoría de las muestras.
  const walletSamples: Array<[string, string, number, string | null]> = [
    ["COMERCIALIZADORA MUNDO CLP\u00a01,000 con CMR Mastercard Contactless ••6592", "Comercializadora Mundo", 1000, null],
    ["SABORES DEL CAMPO CLP\u00a09,000 con CMR Mastercard Contactless ••6592", "Sabores Del Campo", 9000, null],
    ["Santiago Baila Salsa CLP\u00a03,000 con CMR Mastercard Contactless ••6592", "Santiago Baila Salsa", 3000, null],
    ["RedGloba*BREAK CLP 5,200 con CMR Mastercard Contactless ••6592", "Break", 5200, "REDGLOBA"],
    ["RedGloba*BREAK CLP\u00a05,200 con CMR Mastercard Contactless ••6592", "Break", 5200, "REDGLOBA"],
    ["BEAUMONT Y OSORIO SPA CLP\u00a021,890 con CMR Mastercard Contactless ••6592", "Beaumont Y Osorio Spa", 21890, null],
  ];

  for (const [text, merchant, amount, processor] of walletSamples) {
    it(`merchant + monto Google Wallet: ${text.replace(/\u00a0/g, "<NBSP>")}`, () => {
      const p = parseEmail(text);
      expect(p.merchant).toBe(merchant);
      expect(p.amount).toBe(amount);
      expect(p.processor).toBe(processor);
    });
  }

  // MG-124: las 16 muestras literales de Wallet de MercadoPago dentro de los 85
  // raw_events medidos. Antes el prefijo quedaba pegado al comercio ("Merpago
  // Labaliza") y processor era null; ahora deben dar el mismo comercio que el
  // formato del banco ("Compraste $X en MERPAGO LABALIZA").
  const walletMercadoPagoSamples: Array<[string, string, number]> = [
    ["MERPAGO*PAPAJOHNS CLP\u00a016,980 con CMR Mastercard Contactless ••6592", "Papajohns", 16980],
    ["MERPAGO*CHALITO CLP\u00a01,990 con CMR Mastercard Contactless ••6592", "Chalito", 1990],
    ["MERPAGO*CHALITO CLP\u00a06,870 con CMR Mastercard Contactless ••6592", "Chalito", 6870],
    ["MERPAGO*LABALIZA CLP1,600 con CMR Mastercard Contactless ••6592", "Labaliza", 1600],
    ["MERPAGO*MIGAS CLP3,500 con CMR Mastercard Contactless ••6592", "Migas", 3500],
    ["MERPAGO*PATRICIASALVA CLP800 con CMR Mastercard Contactless ••6592", "Patriciasalva", 800],
    ["MERPAGO*LABALIZA CLP1,300 con CMR Mastercard Contactless ••6592", "Labaliza", 1300],
    ["MERPAGO*FLORDESALC CLP7,900 con CMR Mastercard Contactless ••6592", "Flordesalc", 7900],
    ["MERPAGO*DUNKIN CLP3,414 con CMR Mastercard Contactless ••6592", "Dunkin", 3414],
    ["MERPAGO*JUSTBURGERSPA CLP6,654 con CMR Mastercard Contactless ••6592", "Justburgerspa", 6654],
    ["MERPAGO*TEMPLOSMASH CLP10,978 con CMR Mastercard Contactless ••6592", "Templosmash", 10978],
    ["MERPAGO*NICE2MEAT CLP27,128 con CMR Mastercard Contactless ••6592", "Nice2meat", 27128],
    ["MERPAGO*VIVERONOMADE CLP3,000 con CMR Mastercard Contactless ••6592", "Viveronomade", 3000],
    ["MERPAGO*CVEINTICUATRO CLP5,000 con CMR Mastercard Contactless ••6592", "Cveinticuatro", 5000],
    ["MERPAGO*MIGAS CLP1,750 con CMR Mastercard Contactless ••6592", "Migas", 1750],
    ["MERPAGO*LABALIZA CLP2,230 con CMR Mastercard Contactless ••6592", "Labaliza", 2230],
  ];

  for (const [text, merchant, amount] of walletMercadoPagoSamples) {
    it(`MG-124 Wallet MercadoPago: ${merchant} $${amount}`, () => {
      const p = parseEmail(text);
      expect(p.merchant).toBe(merchant);
      expect(p.processor).toBe("MERPAGO");
      expect(p.amount).toBe(amount);
    });
  }

  it("Google Wallet sin comercio (solo dígitos) -> null, no inventar", () => {
    expect(__test__.extractMerchant("12345 CLP\u00a01,000 con CMR Mastercard")).toBeNull();
  });

  it("control negativo: compra de tarjeta sin procesador -> comercio real", () => {
    const p = parseEmail("Compra con tu tarjeta terminada en 1234 en LIDER CLP 4.500 con CMR Mastercard");
    expect(p.merchant).toBe("Lider");
    expect(p.processor).toBeNull();
  });

  // parseEmail sigue leyendo el tope de una promo ($10.000): filtrar promos no
  // es su trabajo (pending necesita el monto para contarlas). El descarte real
  // ocurre en el guard de ingesta; aquí solo verificamos que "Mercado Pago" del
  // texto no se confunda con un prefijo de procesador.
  it("control negativo: promo de cashback no inventa procesador", () => {
    const p = parseEmail("¡Últimos días! 😱💳 Te devolvemos hasta $10.000 en tu primera compra con tu tarjeta Mercado Pago 💫 Inscríbete aquí");
    expect(p.processor).toBeNull();
    expect(p.merchant).not.toMatch(/merpago/i);
  });

  it("procesador RedGloba: quita el prefijo y deja el comercio real", () => {
    const p = parseEmail("Compraste $5.200 en RedGloba BREAK SANTIAGO CHL con tu tarjeta CMR");
    expect(p.merchant).toBe("Break");
    expect(p.processor).toBe("REDGLOBA");
    expect(p.amount).toBe(5200);
  });

  it("control negativo: correo de marketing no devuelve comercio falso", () => {
    const p = parseEmail("¡Gana $25.000 con tu Cuenta Corriente!");
    expect(p.merchant).toBeNull();
  });

  it("pipeline §13: normalized -> parsed -> candidate", () => {
    const raw = "Compra por $32.990 en Lider - 24/08/2026";
    const normalized = normalizeForAI(raw);
    const parsed = parseEmail(raw);
    expect(normalized.length).toBeGreaterThan(10);
    expect(parsed.amount).toBe(32990);
    // candidate requeriría amount != null
    expect(parsed.amount !== null).toBe(true);
  });
});
