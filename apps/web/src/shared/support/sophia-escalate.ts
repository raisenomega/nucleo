import { supabase } from "@shared/lib/supabase";

export type SophiaReport = { id: string; title: string; status: string; updatedAt: string };

// Sophia deja una nota al equipo: registra en el Backlog de Agentes (agent_code 'sophia', tenant-scoped
// vía current_tenant()). Reusa log_agent_backlog (definer, authenticated) — sin migración nueva.
export async function escalateToTeam(question: string): Promise<boolean> {
  const title = question.trim().slice(0, 120);
  if (!title) return false;
  const { error } = await supabase.rpc("log_agent_backlog", {
    p_agent_code: "sophia", p_title: title, p_category: "gap", p_severity: "low",
    p_scope: "tenant", p_source: "agent",
    p_task_context: "Centro de Ayuda: Sophia no encontró destino de navegación para esta consulta.",
  });
  return !error;
}

// Reportes de Sophia para la fila fija de la consola super-admin (lee el backlog y filtra 'sophia').
export async function listSophiaReports(): Promise<SophiaReport[]> {
  const { data, error } = await supabase.rpc("get_agent_backlog", { p_status: null });
  if (error || !data) return [];
  return (data as { id: string; agent_code: string; title: string; status: string; updated_at: string }[])
    .filter((r) => r.agent_code === "sophia")
    .map((r) => ({ id: r.id, title: r.title, status: r.status, updatedAt: r.updated_at }));
}
