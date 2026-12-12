// Portal — suscripciones Stripe del cliente (solo lectura; viven en stripe_subscriptions, leídas por RPC definer).
export interface CustomerSubscription {
  readonly id: string; readonly itemName: string; readonly itemKind: string; readonly frequency: string;
  readonly amount: number; readonly currency: string; readonly status: string;
  readonly currentPeriodEnd: string | null; readonly cancelAtPeriodEnd: boolean; readonly canceledAt: string | null;
  readonly cyclesPaid: number; readonly commitmentCycles: number | null; readonly createdAt: string;
}

export interface SubscriptionPayment {
  readonly id: string; readonly amount: number; readonly currency: string;
  readonly status: string; readonly createdAt: string; readonly method: string;
}
