import { supabase } from "@shared/lib/supabase";
import type { Turn } from "@web-agent/domain/web-agent-tone.types";
import type { IWebAgentPracticeRepository, PracticeSession, PracticeSessionInput } from "@web-agent/domain/web-agent-practice.types";

const TABLE = "web_agent_practice_sessions";

// RLS filtra por tenant (waps_read) y gatea la escritura (waps_write = can_access_module('support','edit')).
export const supabaseWebAgentPracticeRepository: IWebAgentPracticeRepository = {
  async list(): Promise<PracticeSession[]> {
    const { data } = await supabase.from(TABLE).select("id, tone_name, client_type, title, transcript, created_at").order("created_at", { ascending: false });
    return (data ?? []).map((r) => ({
      id: r.id as string,
      toneName: (r.tone_name as string | null) ?? null,
      clientType: (r.client_type as string | null) ?? null,
      title: (r.title as string | null) ?? null,
      transcript: Array.isArray(r.transcript) ? (r.transcript as Turn[]) : [],
      createdAt: (r.created_at as string | null) ?? "",
    }));
  },
  async save(input: PracticeSessionInput): Promise<void> {
    const { error } = await supabase.from(TABLE).insert({
      tone_id: input.toneId, tone_name: input.toneName, client_type: input.clientType, title: input.title, transcript: input.transcript,
    });
    if (error) throw new Error(error.message);
  },
  async updateTitle(id: string, title: string): Promise<void> {
    const { error } = await supabase.from(TABLE).update({ title }).eq("id", id);
    if (error) throw new Error(error.message);
  },
  async remove(id: string): Promise<void> {
    const { error } = await supabase.from(TABLE).delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
