// DIR-4f · Entrega/cierre del deal + reseña del tenant. RPCs definer gateadas a las partes.
// Las RPC de mutación devuelven un código de texto: "ok" o el motivo (forbidden/bad_stage/…).
import { supabase } from "@shared/lib/supabase";
import type { DealReview } from "./deal.types";

const settle = (data: unknown, error: { message: string } | null): string | null =>
  error ? error.message : data === "ok" ? null : String(data);

export async function markDealDelivered(dealId: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("mark_deal_delivered", { _deal_id: dealId });
  return settle(data, error);
}

export async function confirmDealCompleted(dealId: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("confirm_deal_completed", { _deal_id: dealId });
  return settle(data, error);
}

export async function submitDealReview(dealId: string, rating: number, comment: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("submit_deal_review", { _deal_id: dealId, _rating: rating, _comment: comment });
  return settle(data, error);
}

interface RevRow { rating: number; comment: string | null; created_at: string; }

export async function getDealReview(dealId: string): Promise<DealReview | null> {
  const { data, error } = await supabase.rpc("get_deal_review", { _deal_id: dealId });
  if (error) throw new Error(error.message);
  const r = (data as RevRow[] | null)?.[0];
  return r ? { rating: r.rating, comment: r.comment ?? "", createdAt: r.created_at } : null;
}
