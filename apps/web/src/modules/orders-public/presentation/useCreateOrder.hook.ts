import { useState } from "react";
import { ordersPublicRepository } from "@orders-public/infrastructure/orders-public.repository";
import { createProductionIdempotencyKeeper } from "@orders-public/application/idempotency-keeper";
import type { CreateOrderInput, OrderResult } from "@orders-public/domain/order-form.types";

// Mutation de creación de orden. Debounce 3s implícito (busy bloquea el botón).
export function useCreateOrder() {
  const [busy, setBusy] = useState(false);
  // Clave de idempotencia: la misma en los reintentos del mismo contenido; nueva tras un pedido creado (settle).
  const [keeper] = useState(createProductionIdempotencyKeeper);
  async function submit(input: CreateOrderInput): Promise<OrderResult> {
    setBusy(true);
    try {
      const d = await ordersPublicRepository.create({ ...input, idempotencyKey: keeper.keyFor(input) });
      if (!d) return { ok: false, code: "network" };
      if (d.status === "ok" && d.order_number && d.order_id) { keeper.settle(); return { ok: true, orderNumber: d.order_number, orderId: d.order_id, publicToken: d.public_token ?? null }; }
      return { ok: false, code: d.code ?? "network", errors: d.errors };
    } finally { setBusy(false); }
  }
  // Checkout Stripe (one-time o suscripción) para una orden ya creada (redirige a Stripe).
  async function checkout(orderToken: string, subscription: boolean): Promise<{ url?: string; error?: string }> {
    return ordersPublicRepository.createCheckout(orderToken, subscription);
  }
  return { busy, submit, checkout };
}
