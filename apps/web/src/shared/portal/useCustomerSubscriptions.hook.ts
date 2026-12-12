import { useCallback, useEffect, useState } from "react";
import { listSubscriptions } from "@shared/portal/subscription.repository";
import type { CustomerSubscription } from "@shared/portal/subscription.types";

// Suscripciones Stripe del cliente (solo lectura, best-effort; vacío si aún no aplica la migración).
export function useCustomerSubscriptions() {
  const [subscriptions, setSubscriptions] = useState<CustomerSubscription[]>([]);
  const refresh = useCallback(async () => { setSubscriptions(await listSubscriptions()); }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  return { subscriptions, refresh };
}
