import { describe, expect, it } from "vitest";
import { qualifies } from "./forense-eligibility";

const llc = { entity_type: "llc", business_type: "retail" };

describe("qualifies", () => {
  it("calza por tipo de entidad mapeado", () => {
    expect(qualifies({ entity_types: ["llc"] }, llc)).toBe(true);
    expect(qualifies({ entity_types: ["s_corp"] }, llc)).toBe(false);
  });
  it("sin restricción de entidad aplica a todos", () => {
    expect(qualifies({}, llc)).toBe(true);
    expect(qualifies({ entity_types: ["any"] }, llc)).toBe(true);
  });
  it("excluye por industria", () => {
    expect(qualifies({ excluded_industries: ["retail"] }, llc)).toBe(false);
  });
  it("respeta min/max cuando el ingreso cae en rango", () => {
    expect(qualifies({ min_revenue: 10000, max_revenue: 50000 }, llc, 30000)).toBe(true);
  });
  it("excluye cuando el ingreso viola min o max", () => {
    expect(qualifies({ min_revenue: 50000 }, llc, 30000)).toBe(false);
    expect(qualifies({ max_revenue: 50000 }, llc, 80000)).toBe(false);
  });
  it("fail-open: ingreso desconocido o cero no excluye por umbral", () => {
    expect(qualifies({ min_revenue: 50000 }, llc)).toBe(true);
    expect(qualifies({ min_revenue: 50000 }, llc, 0)).toBe(true);
    expect(qualifies({ min_revenue: 50000 }, llc, null)).toBe(true);
  });
});
