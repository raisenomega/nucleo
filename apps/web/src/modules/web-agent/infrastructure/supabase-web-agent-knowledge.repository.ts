import { supabase } from "@shared/lib/supabase";
import type {
  IWebAgentKnowledgeRepository,
  InstructionInput,
  KnowledgeItem,
  KnowledgeKind,
} from "@web-agent/domain/web-agent-knowledge.types";

const TBL = "web_agent_knowledge";

export const supabaseWebAgentKnowledgeRepository: IWebAgentKnowledgeRepository = {
  async list(kind: KnowledgeKind): Promise<KnowledgeItem[]> {
    const { data } = await supabase
      .from(TBL)
      .select("id, kind, title, content, active")
      .eq("kind", kind)
      .order("created_at", { ascending: false });
    return (data as KnowledgeItem[] | null) ?? [];
  },
  async create(kind: KnowledgeKind, input: InstructionInput): Promise<void> {
    const { error } = await supabase
      .from(TBL)
      .insert({ kind, title: input.title, content: input.content });
    if (error) throw new Error(error.message);
  },
  async update(id: string, input: InstructionInput): Promise<void> {
    const { error } = await supabase
      .from(TBL)
      .update({ title: input.title, content: input.content })
      .eq("id", id);
    if (error) throw new Error(error.message);
  },
  async setActive(id: string, active: boolean): Promise<void> {
    const { error } = await supabase.from(TBL).update({ active }).eq("id", id);
    if (error) throw new Error(error.message);
  },
  async remove(id: string): Promise<void> {
    const { error } = await supabase.from(TBL).delete().eq("id", id);
    if (error) throw new Error(error.message);
  },
};
