import { supabase } from "@shared/lib/supabase";
import type { IWebAgentSkillsRepository, WebAgentSkills } from "@web-agent/domain/web-agent-skills.types";

// Lee/guarda los interruptores de Habilidades del Agente Web (vision_enabled/quote_enabled).
// RLS filtra por current_tenant(); escritura vía RPC security definer. Tolera columnas ausentes → ON.
export const supabaseWebAgentSkillsRepository: IWebAgentSkillsRepository = {
  async get(): Promise<WebAgentSkills> {
    const { data } = await supabase.from("web_agent_config").select("vision_enabled, quote_enabled").maybeSingle();
    return { vision: data?.vision_enabled !== false, quote: data?.quote_enabled !== false };
  },
  async save(vision: boolean, quote: boolean): Promise<void> {
    const { error } = await supabase.rpc("set_web_agent_skills", { p_vision: vision, p_quote: quote });
    if (error) throw new Error(error.message);
  },
};
