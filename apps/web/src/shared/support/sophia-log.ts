import { supabase } from "@shared/lib/supabase";

export type SophiaOutcome = "hit_determinista" | "hit_ia" | "charla" | "escalado" | "sin_destino";
export type SophiaQuery = { id: string; question: string; outcome: SophiaOutcome; destinations: string[]; answer: string | null; tenantId: string | null; at: string };
export type SophiaQueries = { total: number; byOutcome: { outcome: string; n: number }[]; items: SophiaQuery[] };

type RawQ = { id: string; question: string; outcome: SophiaOutcome; destinations: string[]; answer: string | null; tenant_id: string | null; at: string };
type RawRes = { total: number; by_outcome: { outcome: string; n: number }[]; items: RawQ[] };

// Registra cada consulta a Sophia (texto + resultado + su respuesta), tenant-scoped vía current_tenant().
// Fire-and-forget: la telemetría NUNCA bloquea ni rompe el chat (fail-safe). Separado del Agent Backlog.
export async function logSophiaQuery(question: string, outcome: SophiaOutcome, destinations: string[], answer: string): Promise<void> {
  try { await supabase.rpc("log_sophia_query", { p_question: question, p_outcome: outcome, p_destinations: destinations, p_answer: answer }); }
  catch { /* fail-safe: no rompe el chat */ }
}

// Lectura super-admin: total + desglose por outcome + consultas recientes.
export async function listSophiaQueries(days = 30, limit = 100): Promise<SophiaQueries | null> {
  const { data, error } = await supabase.rpc("get_sophia_queries", { p_days: days, p_limit: limit });
  if (error || !data || (data as { error?: string }).error) return null;
  const d = data as RawRes;
  return { total: d.total, byOutcome: d.by_outcome,
    items: d.items.map((i) => ({ id: i.id, question: i.question, outcome: i.outcome, destinations: i.destinations, answer: i.answer, tenantId: i.tenant_id, at: i.at })) };
}
