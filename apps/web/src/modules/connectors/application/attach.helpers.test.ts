import { describe, it, expect } from "vitest";
import { ATTACH_MAX_BYTES, preferLink, stripDataUrl, fmtBytes, linkBlockHtml } from "./attach.helpers";

// Lógica pura de la primitiva de adjuntos (el entorno de test es Node, sin DOM/FileReader).
describe("preferLink", () => {
  it("binario cuando el tamaño es menor o igual al umbral", () => {
    expect(preferLink(0)).toBe(false);
    expect(preferLink(ATTACH_MAX_BYTES)).toBe(false);
  });
  it("enlace firmado cuando supera el umbral", () => {
    expect(preferLink(ATTACH_MAX_BYTES + 1)).toBe(true);
  });
});

describe("stripDataUrl", () => {
  it("quita el prefijo data URL y deja solo el base64", () => {
    expect(stripDataUrl("data:application/pdf;base64,QUJD")).toBe("QUJD");
  });
  it("sin coma devuelve la cadena completa", () => {
    expect(stripDataUrl("QUJD")).toBe("QUJD");
  });
});

describe("fmtBytes", () => {
  it("KB por debajo de 1 MB (mínimo 1 KB)", () => {
    expect(fmtBytes(500)).toBe("1 KB");
    expect(fmtBytes(2048)).toBe("2 KB");
  });
  it("MB con un decimal a partir de 1 MB", () => {
    expect(fmtBytes(1024 * 1024)).toBe("1.0 MB");
    expect(fmtBytes(Math.round(2.5 * 1024 * 1024))).toBe("2.5 MB");
  });
});

describe("linkBlockHtml", () => {
  it("arma el bloque con enlace, nombre y tamaño", () => {
    const h = linkBlockHtml("https://x/y?sig=1", "backup.zip", 42 * 1024 * 1024, true);
    expect(h).toContain('href="https://x/y?sig=1"');
    expect(h).toContain("backup.zip");
    expect(h).toContain("42.0 MB");
    expect(h).toContain("Archivo adjunto");
  });
  it("escapa HTML del nombre de archivo", () => {
    expect(linkBlockHtml("u", '<img src=x>.pdf', 1024, false)).toContain("&lt;img src=x&gt;.pdf");
  });
});
