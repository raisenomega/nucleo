// DIR-4d · Hitos de la sala. RPCs definer gateadas a las partes del deal.
import { supabase } from "@shared/lib/supabase";
import type { DealMilestone } from "./deal.types";

interface MsRow { id: string; name: string; due_date: string | null; status: string; completed_at: string | null; }

export async function listDealMilestones(dealId: string): Promise<DealMilestone[]> {
  const { data, error } = await supabase.rpc("list_deal_milestones", { _deal_id: dealId });
  if (error) throw new Error(error.message);
  return ((data as MsRow[] | null) ?? []).map((m) => ({ id: m.id, name: m.name, dueDate: m.due_date, status: m.status, completedAt: m.completed_at }));
}

export async function addDealMilestone(dealId: string, name: string, dueDate: string | null): Promise<string | null> {
  const { error } = await supabase.rpc("add_deal_milestone", { _deal_id: dealId, _name: name, _due_date: dueDate });
  return error ? error.message : null;
}

export async function toggleDealMilestone(milestoneId: string): Promise<string | null> {
  const { error } = await supabase.rpc("toggle_deal_milestone", { _milestone_id: milestoneId });
  return error ? error.message : null;
}
