import { supabase } from "@shared/lib/supabase";

// Canal público (anónimo) hacia el Edge `web-agent-chat`. Se invoca con la ANON key (sesión
// anónima o no), el Edge resuelve el tenant por host con service role. Read-only (Fase C.1).
export type ChatMsg = { role: "user" | "assistant"; content: string };

export type ProbeResult = { enabled: boolean; name?: string; avatarUrl?: string | null };
export type SendResult = { reply?: string; name?: string; avatarUrl?: string | null; error?: string };

function host(): string {
  return typeof window !== "undefined" ? window.location.hostname : "";
}

export async function probeWebAgent(): Promise<ProbeResult> {
  const { data, error } = await supabase.functions.invoke("web-agent-chat", {
    body: { host: host(), probe: true },
  });
  if (error || !data) return { enabled: false };
  return data as ProbeResult;
}

export async function sendWebAgentMessage(text: string, history: ChatMsg[], locale: string): Promise<SendResult> {
  const { data, error } = await supabase.functions.invoke("web-agent-chat", {
    body: { host: host(), text, history, locale },
  });
  if (error) return { error: "network" };
  return (data ?? { error: "network" }) as SendResult;
}
