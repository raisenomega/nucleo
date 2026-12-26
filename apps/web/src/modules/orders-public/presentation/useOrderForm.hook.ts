import { useEffect, useState } from "react";
import { ordersPublicRepository } from "@orders-public/infrastructure/orders-public.repository";
import type { OrderForm, PayConfig, PaymentOption } from "@orders-public/domain/order-form.types";

// Carga el form que aplica al item + métodos de pago + config de pago (Stripe). FetchState simple.
// El pricing es server-autoritativo (_public_preview_price / _public_price_order); no se calcula client-side.
export function useOrderForm(kind: string, itemId: string) {
  const [form, setForm] = useState<OrderForm | null>(null);
  const [methods, setMethods] = useState<PaymentOption[]>([]);
  const [payConfig, setPayConfig] = useState<PayConfig | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "notfound">("loading");
  useEffect(() => {
    let live = true;
    void (async () => {
      const [f, m, pc] = await Promise.all([
        ordersPublicRepository.resolveForm(kind, itemId), ordersPublicRepository.paymentMethods(),
        ordersPublicRepository.payConfig(),
      ]);
      if (!live) return;
      setMethods(m); setPayConfig(pc);
      if (f) { setForm(f); setStatus("ready"); } else setStatus("notfound");
    })();
    return () => { live = false; };
  }, [kind, itemId]);
  return { form, methods, payConfig, status };
}
