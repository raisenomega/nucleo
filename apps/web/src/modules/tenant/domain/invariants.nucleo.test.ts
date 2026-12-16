import { describe, it, expect } from "vitest";
import {
  INVARIANTS,
  assertTenantScoped,
  isAiProviderAllowed,
  isAiSpendWithinBudget,
} from "./invariants.nucleo";

describe("invariantes de nucleo", () => {
  it("estan congelados (no mutables)", () => {
    expect(Object.isFrozen(INVARIANTS)).toBe(true);
    expect(Object.isFrozen(INVARIANTS.tenant)).toBe(true);
    expect(Object.isFrozen(INVARIANTS.ai)).toBe(true);
    expect(Object.isFrozen(INVARIANTS.forbidden)).toBe(true);
  });

  it("aislamiento de tenant: falla sin tenant_id", () => {
    expect(() => assertTenantScoped({})).toThrow();
    expect(() => assertTenantScoped({ tenant_id: "t_123" })).not.toThrow();
  });

  it("IA: anthropic siempre permitido", () => {
    expect(isAiProviderAllowed("anthropic", false, 0)).toBe(true);
  });

  it("IA: secundario requiere autorizacion", () => {
    expect(isAiProviderAllowed("otro", false, 0)).toBe(false);
    expect(isAiProviderAllowed("otro", true, 0)).toBe(true);
  });

  it("IA: maximo 2 secundarios", () => {
    expect(isAiProviderAllowed("otro", true, 2)).toBe(false);
  });

  it("economia: margen 85% congelado", () => {
    expect(Object.isFrozen(INVARIANTS.economics)).toBe(true);
    expect(INVARIANTS.economics.aiMarginFloorPct).toBe(85);
    expect(INVARIANTS.economics.aiBudgetPctOfNet).toBe(15);
  });

  it("economia: gasto IA dentro del techo (15% del neto)", () => {
    expect(isAiSpendWithinBudget(50, 339)).toBe(true); // Pro: $50 <= $50.85
    expect(isAiSpendWithinBudget(60, 339)).toBe(false); // $60 > $50.85
    expect(isAiSpendWithinBudget(28, 193)).toBe(true); // Starter: $28 <= $28.95
    expect(isAiSpendWithinBudget(29, 193)).toBe(false); // $29 > $28.95
  });
});
