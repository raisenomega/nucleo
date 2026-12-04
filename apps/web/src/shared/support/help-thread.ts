import { supabase } from "@shared/lib/supabase";

// Hilo de un ticket del Centro de Ayuda (request + burbujas) y acciones: responder / cambiar estado.
export type ThreadMessage = { id: string; author_role: "tenant" | "dev"; body: string; created_at: string };
export type HelpThreadData = {
  id: string; kind: string; subject: string | null; body: string | null;
  screenshot: string | null; status: string; created_at: string;
  tenant_name: string | null; messages: ThreadMessage[];
};

export async function getHelpThread(id: string): Promise<HelpThreadData | null> {
  const { data, error } = await supabase.rpc("help_request_thread", { p_request_id: id });
  if (error || !data) return null;
  return data as HelpThreadData;
}

export async function replyHelp(id: string, body: string): Promise<boolean> {
  const { error } = await supabase.rpc("help_request_reply", { p_request_id: id, p_body: body });
  return !error;
}

export async function setHelpStatus(id: string, status: string): Promise<boolean> {
  const { error } = await supabase.rpc("help_request_set_status", { p_request_id: id, p_status: status });
  return !error;
}
