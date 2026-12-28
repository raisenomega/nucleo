import { describe, it, expect } from "vitest";
import { validateServiceRequest, URGENCIES } from "../service-request";

describe("validateServiceRequest", () => {
  it("exige tipo de servicio y detalle de 10+ caracteres", () => {
    expect(validateServiceRequest({ serviceType: "Cierre fiscal", detail: "Necesito el cierre 2025 completo" })).toBe(true);
  });
  it("rechaza tipo vacío", () => {
    expect(validateServiceRequest({ serviceType: "  ", detail: "Un detalle suficientemente largo" })).toBe(false);
  });
  it("rechaza detalle corto", () => {
    expect(validateServiceRequest({ serviceType: "CPA", detail: "corto" })).toBe(false);
  });
});

describe("URGENCIES", () => {
  it("son baja/normal/alta", () => {
    expect([...URGENCIES]).toEqual(["baja", "normal", "alta"]);
  });
});
