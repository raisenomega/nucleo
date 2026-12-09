import { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useWebAgentChat } from "@web-agent/public/useWebAgentChat.hook";
import { WebAgentPanel } from "@web-agent/public/WebAgentPanel";

// Widget flotante del vendedor_web en el landing público. Se oculta si el tenant no habilitó
// el agente (probe). Read-only (Fase C.1): conversa, no escribe leads todavía.
export function WebAgentWidget() {
  const { t } = useI18n();
  const chat = useWebAgentChat();
  const [open, setOpen] = useState(false);
  if (!chat.enabled) return null;
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} aria-label={t("webAgentChatOpen")}
        className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-lg">
        <MessageCircle className="h-5 w-5" />{chat.name}
      </button>
    );
  }
  return (
    <div className="fixed bottom-4 left-4 z-50 flex h-[32rem] max-h-[80vh] w-[22rem] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
      <button type="button" onClick={() => setOpen(false)} aria-label={t("close")}
        className="absolute right-2 top-2 z-10 rounded-full p-1 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
      <WebAgentPanel name={chat.name} avatarUrl={chat.avatarUrl} messages={chat.messages} busy={chat.busy} onSend={chat.send} />
    </div>
  );
}
