import { supabase } from "@shared/lib/supabase";
import type { CustomerSubscription, SubscriptionPayment } from "@shared/portal/subscription.types";

type Row = Record<string, unknown>;
const n = (v: unknown) => Number(v ?? 0);
const s = (v: unknown) => (v == null ? null : String(v));

const toSub = (r: Row): CustomerSubscription => ({
  id: r.id as string, itemName: (r.item_name as string) ?? "", itemKind: (r.item_kind as string) ?? "",
  frequency: (r.frequency as string) ?? "", amount: n(r.amount), currency: (r.currency as string) || "usd",
  status: (r.status as string) ?? "", currentPeriodEnd: s(r.current_period_end), cancelAtPeriodEnd: !!r.cancel_at_period_end,
  canceledAt: s(r.canceled_at), cyclesPaid: n(r.cycles_paid),
  commitmentCycles: r.commitment_cycles == null ? null : n(r.commitment_cycles), createdAt: (r.created_at as string) ?? "",
});
const toPayment = (r: Row): SubscriptionPayment => ({
  id: r.id as string, amount: n(r.amount), currency: (r.currency as string) || "usd",
  status: (r.status as string) ?? "", createdAt: (r.created_at as string) ?? "", method: (r.payment_method_type as string) ?? "",
});

export async function listSubscriptions(): Promise<CustomerSubscription[]> {
  const { data } = await supabase.rpc("customer_subscriptions");
  return ((data as Row[] | null) ?? []).map(toSub);
}
export async function listSubscriptionPayments(subId: string): Promise<SubscriptionPayment[]> {
  const { data } = await supabase.rpc("customer_subscription_payments", { p_sub_id: subId });
  return ((data as Row[] | null) ?? []).map(toPayment);
}
export async function cancelSubscription(subId: string): Promise<boolean> {
  const { data, error } = await supabase.rpc("customer_cancel_subscription", { p_sub_id: subId });
  return !error && (data as { ok?: boolean } | null)?.ok === true;
}
