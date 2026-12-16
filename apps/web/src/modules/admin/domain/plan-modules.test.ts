import { describe, it, expect } from "vitest";
import { ACCESS_MODULES } from "@admin/domain/module-access";
import { PLAN_MODULES, planRevela, toPlanBase } from "@admin/domain/plan-modules";

describe("PLAN_MODULES (mapa plan -> módulos visibles)", () => {
  it("Enterprise revela TODA la matriz de accesos", () => {
    const keys = new Set(ACCESS_MODULES.map((m) => m.key));
    expect(new Set(PLAN_MODULES.plan_enterprise)).toEqual(keys);
  });

  it("es creciente: Starter ⊂ Pro ⊂ Enterprise", () => {
    const starter = new Set(PLAN_MODULES.plan_starter);
    const pro = new Set(PLAN_MODULES.plan_pro);
    expect(PLAN_MODULES.plan_starter.every((m) => pro.has(m))).toBe(true);
    expect(PLAN_MODULES.plan_pro.every((m) => PLAN_MODULES.plan_enterprise.includes(m))).toBe(true);
    expect(pro.size).toBeGreaterThan(starter.size);
  });

  it("Starter NO revela contabilidad, ops, forense ni gobernanza", () => {
    for (const m of ["accounting", "routes", "payroll", "inventory", "forense", "cv_destino"]) {
      expect(planRevela(m, "plan_starter")).toBe(false);
    }
  });

  it("Starter SÍ revela su núcleo de ventas/CRM", () => {
    for (const m of ["dashboard", "leads", "quotes", "billing", "orders", "customers", "planes"]) {
      expect(planRevela(m, "plan_starter")).toBe(true);
    }
  });

  it("Pro revela contabilidad y forense; no gobernanza", () => {
    expect(planRevela("accounting", "plan_pro")).toBe(true);
    expect(planRevela("forense", "plan_pro")).toBe(true);
    expect(planRevela("cv_destino", "plan_pro")).toBe(false);
  });

  it("plan nulo = fail-open (no endurece la vista hasta que el plan es real)", () => {
    for (const m of ["accounting", "forense", "cualquier_cosa"]) {
      expect(planRevela(m, null)).toBe(true);
    }
  });

  it("módulo fuera de la matriz = visible (claves futuras no mapeadas)", () => {
    expect(planRevela("modulo_inexistente", "plan_starter")).toBe(true);
  });

  it("toPlanBase hace narrow seguro", () => {
    expect(toPlanBase("plan_pro")).toBe("plan_pro");
    expect(toPlanBase("plan_basura")).toBe(null);
    expect(toPlanBase(null)).toBe(null);
    expect(toPlanBase(undefined)).toBe(null);
  });
});
