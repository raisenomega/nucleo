import { describe, it, expect } from "vitest";
import { defaultsFor } from "@admin/domain/module-access";
import { gateCan } from "@admin/domain/plan-modules";

// gateCan = rol ∩ plan, TECHO DURO: el plan oculta la vista a TODOS los roles (incluido ceo).
describe("gateCan (techo duro de plan por módulo)", () => {
  const ceo = defaultsFor("ceo"); // acceso total por rol

  it("ceo en Starter NO ve módulos Pro/Enterprise (el plan es techo, no el rol)", () => {
    for (const m of ["accounting", "forense", "redes", "documents", "payroll", "inventory"]) {
      expect(gateCan(ceo, m, "view", "plan_starter")).toBe(false);
    }
  });

  it("ceo en Starter SÍ ve el núcleo Starter + Valores (cv_*, libre para todo plan)", () => {
    for (const m of ["dashboard", "leads", "quotes", "billing", "orders", "customers", "reports", "support", "settings", "planes", "cv_destino"]) {
      expect(gateCan(ceo, m, "view", "plan_starter")).toBe(true);
    }
  });

  it("Valores (cv_*) es libre para cualquier plan: Starter/Pro/Enterprise lo revelan", () => {
    for (const p of ["plan_starter", "plan_pro", "plan_enterprise"] as const) {
      expect(gateCan(ceo, "cv_destino", "view", p)).toBe(true);
    }
    expect(gateCan(ceo, "accounting", "view", "plan_pro")).toBe(true);
  });

  it("plan nulo = fail-open (no endurece hasta que el plan es real)", () => {
    expect(gateCan(ceo, "accounting", "view", null)).toBe(true);
    expect(gateCan(ceo, "cv_destino", "view", null)).toBe(true);
  });

  it("el rol sigue filtrando dentro del plan: sin acceso de rol => false aunque el plan revele", () => {
    expect(gateCan({}, "leads", "view", "plan_starter")).toBe(false);
  });
});
