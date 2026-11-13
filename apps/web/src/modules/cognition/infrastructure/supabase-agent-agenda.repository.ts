import { supabase } from "@shared/lib/supabase";
import type { AgentAgendaRepo, AgendaNote } from "@cognition/domain/agent-agenda.types";

// Lee los recordatorios de agentes del tenant (RPC get_agent_agenda_notes, filtrada por current_tenant).
export const supabaseAgentAgendaRepository: AgentAgendaRepo = {
  async list() {
    const { data } = await supabase.rpc("get_agent_agenda_notes");
    return (data as AgendaNote[] | null) ?? [];
  },
};
