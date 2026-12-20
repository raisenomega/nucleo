import { describe, it, expect } from "vitest";
import { ACCESS_MODULES } from "@admin/domain/module-access";
import { PLAN_MODULES, planRevela, planRevelaNav, toPlanBase } from "@admin/domain/plan-modules";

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

  it("Starter NO revela AR/Redes/Documentos, contabilidad, ops ni forense", () => {
    for (const m of ["accounts_receivable", "redes", "documents", "accounting", "routes", "payroll", "inventory", "forense"]) {
      expect(planRevela(m, "plan_starter")).toBe(false);
    }
  });

  it("Starter revela su núcleo (11 módulos del mapa) + Valores (cv_*, libre para todo plan)", () => {
    expect(PLAN_MODULES.plan_starter).toHaveLength(11);
    for (const m of ["dashboard", "leads", "marketing", "quotes", "billing", "orders", "customers", "reports", "support", "settings", "planes", "cv_destino"]) {
      expect(planRevela(m, "plan_starter")).toBe(true);
    }
  });

  it("Pro revela AR/Redes/Documentos + contabilidad + forense; Valores libre también en Pro", () => {
    for (const m of ["accounts_receivable", "redes", "documents", "accounting", "forense"]) {
      expect(planRevela(m, "plan_pro")).toBe(true);
    }
    expect(planRevela("cv_destino", "plan_pro")).toBe(true); // Valores: libre para cualquier plan
  });

  it("plan nulo = fail-open (no endurece la vista hasta que el plan es real)", () => {
    for (const m of ["accounting", "forense", "cualquier_cosa"]) {
      expect(planRevela(m, null)).toBe(true);
    }
  });

  it("módulo fuera de la matriz = visible (claves futuras no mapeadas)", () => {
    expect(planRevela("modulo_inexistente", "plan_starter")).toBe(true);
  });

  it("planRevelaNav: Starter oculta ops/RRHH/contabilidad/redes/management/agentes", () => {
    for (const k of ["operations", "hr", "accounting", "navRedes", "management", "agentes", "inventory", "finance", "sophia", "catConfig", "accessConfig"]) {
      expect(planRevelaNav(k, "plan_starter")).toBe(false);
    }
    // Starter incluye medición del landing: Campañas + Analytics (herramientas reales de su web).
    for (const k of ["salesCrm", "landing", "landingCampaigns", "landingAnalytics", "reports"]) {
      expect(planRevelaNav(k, "plan_starter")).toBe(true);
    }
  });

  it("planRevelaNav: Pro revela ops/RRHH/contabilidad/agentes; null = fail-open", () => {
    for (const k of ["operations", "hr", "accounting", "agentes", "navRedes", "landingCampaigns", "landingAnalytics"]) {
      expect(planRevelaNav(k, "plan_pro")).toBe(true);
    }
    expect(planRevelaNav("operations", null)).toBe(true);
  });

  it("toPlanBase hace narrow seguro", () => {
    expect(toPlanBase("plan_pro")).toBe("plan_pro");
    expect(toPlanBase("plan_basura")).toBe(null);
    expect(toPlanBase(null)).toBe(null);
    expect(toPlanBase(undefined)).toBe(null);
  });
});
