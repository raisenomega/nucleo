import { supabase } from "@shared/lib/supabase";

// Pasos / seguimiento de un ticket (lado DEV, via RPCs definer guard is_superadmin).
export type HelpStep = {
  id: string; title: string; status: string; position: number;
  assignee_id: string | null; assignee_name: string | null;
};

export async function listSteps(requestId: string): Promise<HelpStep[]> {
  const { data, error } = await supabase.rpc("help_steps_list", { p_request_id: requestId });
  if (error || !data) return [];
  return data as HelpStep[];
}

export async function addStep(requestId: string, title: string): Promise<boolean> {
  const { error } = await supabase.rpc("help_step_add", { p_request_id: requestId, p_title: title });
  return !error;
}

export async function setStepStatus(id: string, status: string): Promise<boolean> {
  const { error } = await supabase.rpc("help_step_set_status", { p_step_id: id, p_status: status });
  return !error;
}

export async function assignStep(id: string, assignee: string | null): Promise<boolean> {
  const { error } = await supabase.rpc("help_step_assign", { p_step_id: id, p_assignee: assignee });
  return !error;
}

export async function removeStep(id: string): Promise<boolean> {
  const { error } = await supabase.rpc("help_step_remove", { p_step_id: id });
  return !error;
}
