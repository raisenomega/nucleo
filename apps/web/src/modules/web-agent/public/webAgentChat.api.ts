import { supabase } from "@shared/lib/supabase";

// Canal público (anónimo) hacia el Edge `web-agent-chat`. Se invoca con la ANON key (sesión
// anónima o no), el Edge resuelve el tenant por host con service role. Read-only (Fase C.1).
// Cotización borrador devuelta por el Edge (Fase E.2): el widget la rinde como PDF réplica exacta client-side.
export type WebQuoteItem = { description: string; quantity: number; unitPrice: number; taxPct: number; discountPct: number; lineTotal: number };
export type WebQuote = {
  id: string; quoteNumber: string | null; clientName: string; clientPhone: string | null; clientEmail: string | null; clientAddress: string | null;
  items: WebQuoteItem[]; subtotal: number; taxTotal: number; total: number; status: string; validUntil: string | null; notes: string | null; terms: string | null; createdAt: string;
};
export type ChatMsg = { role: "user" | "assistant"; content: string; img?: string; quote?: WebQuote; approvalUrl?: string };
// Foto adjunta (Fase D, visión): base64 directo a Anthropic (no se almacena). dataUrl = preview local.
export type ChatImage = { media_type: string; data: string; dataUrl: string };

export type ProbeResult = { enabled: boolean; name?: string; avatarUrl?: string | null };
export type SendResult = { reply?: string; name?: string; avatarUrl?: string | null; error?: string; quote?: WebQuote; quoteApprovalUrl?: string | null };

export function readChatImage(file: File): Promise<ChatImage> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => { const url = String(r.result); resolve({ media_type: file.type, data: url.split(",")[1] ?? "", dataUrl: url }); };
    r.onerror = () => reject(new Error("read"));
    r.readAsDataURL(file);
  });
}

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

export async function sendWebAgentMessage(text: string, history: ChatMsg[], locale: string, image?: ChatImage): Promise<SendResult> {
  const { data, error } = await supabase.functions.invoke("web-agent-chat", {
    body: {
      host: host(), text, locale,
      history: history.map((m) => ({ role: m.role, content: m.content })), // nunca re-enviar fotos viejas
      image: image ? { media_type: image.media_type, data: image.data } : undefined,
    },
  });
  if (error) return { error: "network" };
  return (data ?? { error: "network" }) as SendResult;
}
