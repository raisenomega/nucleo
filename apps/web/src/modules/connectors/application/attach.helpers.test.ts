import { describe, it, expect } from "vitest";
import { ATTACH_MAX_BYTES, preferLink, stripDataUrl } from "./attach.helpers";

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
