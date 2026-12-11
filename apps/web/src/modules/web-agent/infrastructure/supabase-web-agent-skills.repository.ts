import { supabase } from "@shared/lib/supabase";
import type { IWebAgentSkillsRepository, WebAgentSkills } from "@web-agent/domain/web-agent-skills.types";

// Lee/guarda Habilidades del Agente Web (vision/quote toggles + tope diario de auto-envío).
// RLS filtra por current_tenant(); escritura vía RPCs security definer. Tolera columnas ausentes → ON / 20.
export const supabaseWebAgentSkillsRepository: IWebAgentSkillsRepository = {
  async get(): Promise<WebAgentSkills> {
    const { data } = await supabase.from("web_agent_config").select("vision_enabled, quote_enabled, autonomy_daily_cap").maybeSingle();
    return { vision: data?.vision_enabled !== false, quote: data?.quote_enabled !== false, cap: (data?.autonomy_daily_cap as number) ?? 20 };
  },
  async save(vision: boolean, quote: boolean): Promise<void> {
    const { error } = await supabase.rpc("set_web_agent_skills", { p_vision: vision, p_quote: quote });
    if (error) throw new Error(error.message);
  },
  async saveCap(cap: number): Promise<void> {
    const { error } = await supabase.rpc("set_web_agent_send_cap", { p_cap: cap });
    if (error) throw new Error(error.message);
  },
};
