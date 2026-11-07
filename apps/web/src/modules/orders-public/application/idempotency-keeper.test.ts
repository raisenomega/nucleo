// @vitest-environment node
import { describe, expect, it } from "vitest";
import { createIdempotencyKeeper, createProductionIdempotencyKeeper } from "./idempotency-keeper";

// Generador determinista que cuenta sus llamadas: deja ver si keyFor reutilizó la clave o estrenó otra.
function counting() {
  let calls = 0;
  return { generate: () => `k${++calls}`, calls: () => calls };
}
// Lo que el hook entrega a keyFor: el CreateOrderInput tal cual (sin la clave ni user_agent/referrer).
const order = (qty: number) => ({
  formId: "form-1", items: [{ kind: "service", id: "svc-1", qty, name: "Plan" }],
  customFields: { name: "Ana", email: "ana@example.com", bins: 2 },
  paymentMethodKey: "cash", couponCode: null, clientTotal: 49.5, offerId: null,
});
const UUID_V4 = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe("createIdempotencyKeeper", () => {
  it("a) el mismo payload dos veces da la misma clave y genera una sola vez", () => {
    const g = counting();
    const keeper = createIdempotencyKeeper(g.generate);
    const first = keeper.keyFor(order(1));
    expect(keeper.keyFor(order(1))).toBe(first);
    expect(g.calls()).toBe(1);
  });

  it("b) si cambia una cantidad, la clave es nueva", () => {
    const keeper = createIdempotencyKeeper(counting().generate);
    const first = keeper.keyFor(order(1));
    expect(keeper.keyFor(order(2))).not.toBe(first);
  });

  it("c) las mismas propiedades en otro orden dan la misma clave", () => {
    const keeper = createIdempotencyKeeper(counting().generate);
    const first = keeper.keyFor({ a: 1, nested: { x: [1, { p: 1, q: 2 }], y: "z" } });
    expect(keeper.keyFor({ nested: { y: "z", x: [1, { q: 2, p: 1 }] }, a: 1 })).toBe(first);
  });

  it("d) tras settle(), el mismo payload da una clave nueva", () => {
    const keeper = createIdempotencyKeeper(counting().generate);
    const first = keeper.keyFor(order(1));
    keeper.settle();
    expect(keeper.keyFor(order(1))).not.toBe(first);
  });

  it("e) dos payloads que solo difieren en una Date dan claves distintas", () => {
    const keeper = createIdempotencyKeeper(counting().generate);
    const first = keeper.keyFor({ ...order(1), at: new Date(0) });
    expect(keeper.keyFor({ ...order(1), at: new Date(1000) })).not.toBe(first);
  });

  it("f) producción: UUID v4, y dos instancias dan claves distintas", () => {
    const a = createProductionIdempotencyKeeper().keyFor(order(1));
    const b = createProductionIdempotencyKeeper().keyFor(order(1));
    expect(a).toMatch(UUID_V4);
    expect(b).toMatch(UUID_V4);
    expect(a).not.toBe(b);
  });

  it("g) una propiedad con valor undefined equivale a no tenerla", () => {
    const g = counting();
    const keeper = createIdempotencyKeeper(g.generate);
    const first = keeper.keyFor({ formId: "form-1", couponCode: undefined });
    expect(keeper.keyFor({ formId: "form-1" })).toBe(first);
    expect(g.calls()).toBe(1);
  });
});
