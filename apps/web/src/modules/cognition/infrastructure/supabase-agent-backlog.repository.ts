import { supabase } from "@shared/lib/supabase";
import type { AgentBacklogRepo, BacklogItem } from "@cognition/domain/agent-backlog.types";

type Row = {
  id: string; agent_code: string; category: string; severity: string; scope: string; title: string;
  task_context: string | null; precedent: string | null; location: string | null; proposed_fix: string | null;
  wish: string | null; status: string; source: string; seen_count: number; updated_at: string;
};

const map = (r: Row): BacklogItem => ({
  id: r.id, agentCode: r.agent_code, category: r.category, severity: r.severity, scope: r.scope, title: r.title,
  taskContext: r.task_context, precedent: r.precedent, location: r.location, proposedFix: r.proposed_fix, wish: r.wish,
  status: r.status as BacklogItem["status"], source: r.source, seenCount: r.seen_count, updatedAt: r.updated_at,
});

// get_agent_backlog devuelve jsonb (array); las escrituras van por RPC (guard is_ceo_or_above).
export const supabaseAgentBacklogRepository: AgentBacklogRepo = {
  async list(status) {
    const { data } = await supabase.rpc("get_agent_backlog", { p_status: status ?? null });
    return ((data as Row[] | null) ?? []).map(map);
  },
  async add(i) {
    await supabase.rpc("log_agent_backlog", {
      p_agent_code: i.agentCode, p_title: i.title, p_category: i.category ?? "other", p_severity: i.severity ?? "medium",
      p_precedent: i.precedent ?? null, p_location: i.location ?? null, p_proposed_fix: i.proposedFix ?? null,
      p_scope: i.scope ?? "platform", p_source: "manual", p_task_context: i.taskContext ?? null, p_wish: i.wish ?? null,
    });
  },
  async setStatus(id, status) { await supabase.rpc("set_agent_backlog_status", { p_id: id, p_status: status }); },
};
