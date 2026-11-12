import { describe, it, expect } from "vitest";
import { POSITIONS } from "./positions.catalog";

describe("POSITIONS (catálogo de cargos)", () => {
  it("es válido: no vacío, sin duplicados, todos strings no vacíos", () => {
    expect(POSITIONS.length).toBeGreaterThan(10);
    expect(new Set(POSITIONS).size).toBe(POSITIONS.length);
    expect(POSITIONS.every((p) => typeof p === "string" && p.trim().length > 0)).toBe(true);
  });

  it("incluye los cargos clave de contabilidad/finanzas", () => {
    expect(POSITIONS).toContain("Contador");
    expect(POSITIONS).toContain("Director Financiero");
  });
});
