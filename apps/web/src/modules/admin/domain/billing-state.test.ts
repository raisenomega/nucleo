import { describe, it, expect } from "vitest";
import { billingState } from "./billing-state";

const NOW = Date.UTC(2026, 11, 18, 12, 0, 0);
const iso = (deltaDays: number) => new Date(NOW + deltaDays * 86_400_000).toISOString();

describe("billingState", () => {
  it("active/platform/null/undefined nunca bloquean", () => {
    for (const s of ["active", "platform", null, undefined]) {
      expect(billingState(s, null, NOW).state).toBe("active");
    }
  });

  it("disabled = bloqueo duro", () => {
    expect(billingState("disabled", null, NOW).state).toBe("blocked");
    expect(billingState("disabled", iso(10), NOW).state).toBe("blocked");
  });

  it("paused dentro de la gracia = grace con días restantes (ceil, mínimo 1)", () => {
    expect(billingState("paused", iso(5), NOW)).toEqual({ state: "grace", daysLeft: 5 });
    expect(billingState("paused", iso(0.2), NOW)).toEqual({ state: "grace", daysLeft: 1 });
  });

  it("paused con gracia vencida o sin grace_until = bloqueo duro", () => {
    expect(billingState("paused", iso(-1), NOW).state).toBe("blocked");
    expect(billingState("paused", null, NOW).state).toBe("blocked");
    expect(billingState("paused", "not-a-date", NOW).state).toBe("blocked");
  });
});
