import { supabase } from "@shared/lib/supabase";
import type { AutonomyChannel, AutonomyMode, IWebAgentRepository, WebAgentAutonomy, WebAgentIdentity } from "@web-agent/domain/web-agent.types";

const BUCKET = "brand";
const urlOf = (path: string | null) =>
  path ? supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl : null;

// Lee la config 1-fila del tenant (RLS filtra por current_tenant()); guarda vía RPC security definer.
export const supabaseWebAgentRepository: IWebAgentRepository = {
  async getIdentity(): Promise<WebAgentIdentity> {
    const { data } = await supabase.from("web_agent_config").select("display_name, avatar_path").maybeSingle();
    const path = (data?.avatar_path as string | null) ?? null;
    return { displayName: (data?.display_name as string | null) ?? "", avatarPath: path, avatarUrl: urlOf(path) };
  },
  async saveIdentity(displayName: string, avatarPath: string | null): Promise<void> {
    const { error } = await supabase.rpc("save_web_agent_identity", { p_display_name: displayName, p_avatar_path: avatarPath });
    if (error) throw new Error(error.message);
  },
  async getAutonomy(): Promise<WebAgentAutonomy> {
    const { data } = await supabase.from("web_agent_config").select("autonomy_mode, autonomy_channels").maybeSingle();
    const mode: AutonomyMode = data?.autonomy_mode === "autonomous" ? "autonomous" : "supervised";
    const raw = Array.isArray(data?.autonomy_channels) ? (data!.autonomy_channels as string[]) : [];
    const channels = raw.filter((c): c is AutonomyChannel => c === "email" || c === "whatsapp");
    return { mode, channels };
  },
  async saveAutonomy(mode: AutonomyMode, channels: AutonomyChannel[]): Promise<void> {
    const { error } = await supabase.rpc("set_web_agent_autonomy", { p_mode: mode, p_channels: channels });
    if (error) throw new Error(error.message);
  },
};
