import { supabase } from "@shared/lib/supabase";
import type { IWebAgentTrainer, TrainerReply, Turn } from "@web-agent/domain/web-agent-tone.types";

// Canal autenticado hacia el Edge `web-agent-train` (entrenador de tonos, T.2/T.3).
// Mapea los códigos del Edge a un mensaje LEGIBLE para que la UI nunca quede muda (fin del "no veo respuesta").
const REASON: Record<string, string> = {
  ai_not_configured: "La IA no está configurada para este negocio (activá tu clave en Identidad o pedí el modo demo).",
  quota_reached: "Alcanzaste el tope de IA de tu plan este mes. Subí de plan o conectá tu propia clave en Identidad para seguir entrenando.",
  ai_unavailable: "La IA no respondió ahora mismo. Probá de nuevo en un momento.",
  forbidden: "No tenés permiso sobre este tono.",
  save_failed: "No se pudo guardar el ADN.",
  empty: "Todavía no hay conversación para destilar.",
};

async function invoke(body: Record<string, unknown>, pick: "message" | "adn"): Promise<TrainerReply> {
  const { data, error } = await supabase.functions.invoke("web-agent-train", { body });
  const d = data as Record<string, unknown> | null;
  if (error) return { text: "", error: "No se pudo contactar al entrenador. Revisá tu conexión." };
  const code = typeof d?.error === "string" ? d.error : null;
  if (code) return { text: "", error: REASON[code] ?? "Ocurrió un problema con el entrenador." };
  return { text: (d?.[pick] as string | undefined) ?? "", error: null };
}

export const webAgentTrainer: IWebAgentTrainer = {
  clientReply: (toneId, clientType, history: Turn[], locale) =>
    invoke({ toneId, mode: "client", clientType, history, locale }, "message"),
  distill: (toneId, history: Turn[], locale) =>
    invoke({ toneId, mode: "distill", history, locale }, "adn"),
};
