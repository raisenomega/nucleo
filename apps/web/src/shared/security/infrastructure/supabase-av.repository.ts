import { supabase } from "@shared/lib/supabase";
import type { AvDashboard, IAvRepository } from "@shared/security/domain/security-av.types";

// Infra del antivirus global (AV-GLOBAL · AV-G5a). RPCs sellados (solo super-admin).
export const supabaseAvRepository: IAvRepository = {
  async getAvEvents(): Promise<AvDashboard | null> {
    const { data, error } = await supabase.rpc("get_av_events", { _limit: 100 });
    return error || !data ? null : (data as unknown as AvDashboard);
  },
  async resolveEvent(id: string, notes: string): Promise<boolean> {
    const { error } = await supabase.rpc("resolve_guardian_event", { p_id: id, p_notes: notes });
    return !error;
  },
  async suspendUser(userId: string, reason: string): Promise<boolean> {
    const { error } = await supabase.rpc("suspend_user", { _user: userId, _reason: reason });
    return !error;
  },
};
