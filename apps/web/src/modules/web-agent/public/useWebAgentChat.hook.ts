import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { probeWebAgent, sendWebAgentMessage, type ChatImage, type ChatMsg } from "@web-agent/public/webAgentChat.api";

// Estado del chat público: probe al montar (oculta el widget si el tenant no lo habilitó),
// lista de mensajes y envío con historial. Sin persistencia (localStorage/DB llegan luego).
export function useWebAgentChat() {
  const { t, locale } = useI18n();
  const [enabled, setEnabled] = useState(false);
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    void probeWebAgent().then((r) => {
      if (!alive || !r.enabled) return;
      setEnabled(true);
      setName(r.name ?? "");
      setAvatarUrl(r.avatarUrl ?? null);
    });
    return () => { alive = false; };
  }, []);

  async function send(text: string, image?: ChatImage) {
    const clean = text.trim();
    if ((!clean && !image) || busy) return;
    const next: ChatMsg[] = [...messages, { role: "user", content: clean || t("webAgentChatPhoto"), img: image?.dataUrl }];
    setMessages(next);
    setBusy(true);
    const res = await sendWebAgentMessage(clean, next, locale, image);
    setBusy(false);
    const reply = res.error ? t("webAgentChatError") : (res.reply ?? t("webAgentChatError"));
    setMessages([...next, { role: "assistant", content: reply, quote: res.error ? undefined : res.quote, approvalUrl: res.error ? undefined : (res.quoteApprovalUrl ?? undefined) }]);
  }

  return { enabled, name, avatarUrl, messages, busy, send };
}
