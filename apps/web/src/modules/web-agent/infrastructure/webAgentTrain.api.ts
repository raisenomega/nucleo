import { supabase } from "@shared/lib/supabase";
import type { IWebAgentTrainer, Turn } from "@web-agent/domain/web-agent-tone.types";

// Canal autenticado hacia el Edge `web-agent-train` (entrenador de tonos, T.2).
async function invoke(toneId: string, mode: "client" | "distill", history: Turn[], locale: string): Promise<Record<string, unknown> | null> {
  const { data, error } = await supabase.functions.invoke("web-agent-train", { body: { toneId, mode, history, locale } });
  const d = data as Record<string, unknown> | null;
  if (error || !d || d.error) return null;
  return d;
}

export const webAgentTrainer: IWebAgentTrainer = {
  async clientReply(toneId, history, locale) {
    const d = await invoke(toneId, "client", history, locale);
    return (d?.message as string | undefined) ?? "";
  },
  async distill(toneId, history, locale) {
    const d = await invoke(toneId, "distill", history, locale);
    return (d?.adn as string | undefined) ?? "";
  },
};
