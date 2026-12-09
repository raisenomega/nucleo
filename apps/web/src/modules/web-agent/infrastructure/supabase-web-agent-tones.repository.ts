import { supabase } from "@shared/lib/supabase";
import type { IWebAgentTonesRepository, ToneInput, ToneItem } from "@web-agent/domain/web-agent-tone.types";

const TABLE = "web_agent_tones";
const row = (i: ToneInput) => ({ name: i.name, when_to_use: i.whenToUse, adn: i.adn });

// RLS filtra por tenant (wat_read) y gatea la escritura (wat_write = can_access_module('support','edit')).
export const supabaseWebAgentTonesRepository: IWebAgentTonesRepository = {
  async list(): Promise<ToneItem[]> {
    const { data } = await supabase.from(TABLE).select("id, name, when_to_use, adn, active").order("created_at");
    return (data ?? []).map((r) => ({
      id: r.id as string,
      name: (r.name as string | null) ?? "",
      whenToUse: (r.when_to_use as string | null) ?? null,
      adn: (r.adn as string | null) ?? null,
      active: !!r.active,
    }));
  },
  async create(input: ToneInput): Promise<void> {
    const { error } = await supabase.from(TABLE).insert(row(input));
    if (error) throw new Error(error.message);
  },
  async update(id: string, input: ToneInput): Promise<void> {
    const { error } = await supabase.from(TABLE).update(row(input)).eq("id", id);
    if (error) throw new Error(error.message);
  },
  async setActive(id: string, active: boolean): Promise<void> {
    const { error } = await supabase.from(TABLE).update({ active }).eq("id", id);
    if (error) throw new Error(error.message);
  },
  async remove(id: string): Promise<void> {
    const { error } = await supabase.from(TABLE).delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
