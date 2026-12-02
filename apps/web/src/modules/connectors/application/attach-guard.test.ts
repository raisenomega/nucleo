import { describe, it, expect } from "vitest";
import { checkFile, sanitizeFilename } from "./attach-guard";

// Bytes de encabezado por tipo (magic-bytes reales).
const PDF = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d]);           // %PDF-
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d]);           // .PNG
const MZ = new Uint8Array([0x4d, 0x5a, 0x90, 0x00]);                  // ejecutable PE
const ELF = new Uint8Array([0x7f, 0x45, 0x4c, 0x46]);                 // ejecutable ELF
const SVG = new TextEncoder().encode("<svg xmlns='...'><script>evil()</script>");
const txt = (s: string) => new TextEncoder().encode(s);

describe("checkFile — cero tolerancia", () => {
  it("acepta un PDF legítimo", () => {
    expect(checkFile("factura.pdf", 1000, PDF, true)).toEqual({ ok: true, filename: "factura.pdf" });
  });
  it("acepta un PNG legítimo", () => {
    expect(checkFile("logo.png", 500, PNG, true).ok).toBe(true);
  });
  it("bloquea extensión no permitida (.exe)", () => {
    expect(checkFile("virus.exe", 10, MZ, true).ok).toBe(false);
  });
  it("bloquea ejecutable disfrazado de .pdf (MZ)", () => {
    expect(checkFile("factura.pdf", 10, MZ, true).ok).toBe(false);
  });
  it("bloquea ELF disfrazado de .png", () => {
    expect(checkFile("logo.png", 10, ELF, true).ok).toBe(false);
  });
  it("bloquea doble extensión (factura.pdf.exe cae por ext final)", () => {
    expect(checkFile("factura.exe", 10, MZ, true).ok).toBe(false);
  });
  it("bloquea doble extensión intermedia peligrosa (foto.svg.png)", () => {
    expect(checkFile("foto.svg.png", 10, PNG, true).ok).toBe(false);
  });
  it("bloquea SVG con <script> (contenido activo) aunque diga .txt", () => {
    expect(checkFile("nota.txt", 50, SVG, true).ok).toBe(false);
  });
  it("bloquea contenido que no coincide con la extensión (.pdf con texto plano)", () => {
    expect(checkFile("doc.pdf", 10, txt("hola mundo"), true).ok).toBe(false);
  });
  it("bloquea archivo vacío y archivo demasiado grande", () => {
    expect(checkFile("a.pdf", 0, PDF, true).ok).toBe(false);
    expect(checkFile("a.pdf", 11 * 1024 * 1024, PDF, true).ok).toBe(false);
  });
});

describe("sanitizeFilename", () => {
  it("quita path traversal y override RTL", () => {
    expect(sanitizeFilename("../../etc/passwd")).not.toContain("/");
    expect(sanitizeFilename("factura‮gnp.exe")).not.toContain("‮");
  });
  it("nombre vacío → 'archivo'", () => {
    expect(sanitizeFilename("   ")).toBe("archivo");
  });
});
