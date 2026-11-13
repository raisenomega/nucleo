import { supabase } from "@shared/lib/supabase";
import type { AgentAgendaRepo, AgendaNote } from "@cognition/domain/agent-agenda.types";

// Lee los recordatorios de agentes del tenant (RPC get_agent_agenda_notes, filtrada por current_tenant).
export const supabaseAgentAgendaRepository: AgentAgendaRepo = {
  async list() {
    const to = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10); // ventana de 1 año (incluye anuales)
    const { data } = await supabase.rpc("get_agent_agenda_notes", { p_to: to });
    return (data as AgendaNote[] | null) ?? [];
  },
};
