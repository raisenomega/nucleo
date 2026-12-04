import { describe, it, expect } from "vitest";
import { sanitizeSubject, sanitizeBody, hasThreat, SUBJECT_MAX, BODY_MAX } from "@shared/support/support-sanitize";

describe("support-sanitize (B1)", () => {
  it("asunto: quita CR/LF (anti header-injection) y colapsa espacios", () => {
    expect(sanitizeSubject("Hola\r\nBcc: x@y.com")).toBe("Hola Bcc: x@y.com");
    expect(sanitizeSubject("Factura   #123")).toBe("Factura #123");
  });
  it("quita control chars y override RTL (U+202A–202E)", () => {
    expect(sanitizeSubject("a\u0000\u0007‮b")).toBe("ab");
    expect(sanitizeBody("x\u0000\u001fy")).toBe("xy");
  });
  it("cuerpo: normaliza CRLF a \\n, conserva saltos y colapsa los excesivos", () => {
    expect(sanitizeBody("a\r\nb")).toBe("a\nb");
    expect(sanitizeBody("a\n\n\n\n\nb")).toBe("a\n\n\nb");
    expect(sanitizeBody("línea 1\nlínea 2")).toBe("línea 1\nlínea 2");
  });
  it("acota la longitud", () => {
    expect(sanitizeSubject("x".repeat(500))).toHaveLength(SUBJECT_MAX);
    expect(sanitizeBody("y".repeat(BODY_MAX + 100))).toHaveLength(BODY_MAX);
  });
  it("detecta markup activo para reportar (no muta el texto aquí)", () => {
    expect(hasThreat("<script>alert(1)</script>")).toBe(true);
    expect(hasThreat("javascript:alert(1)")).toBe(true);
    expect(hasThreat("<img onerror=x>")).toBe(true);
    expect(hasThreat("pregunta normal sobre mis facturas")).toBe(false);
  });
});
