import { useState } from "react";
import { Send, UserCircle } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { ChatMsg } from "@web-agent/public/webAgentChat.api";

type Props = { name: string; avatarUrl: string | null; messages: ChatMsg[]; busy: boolean; onSend: (t: string) => void };

// Cuerpo del chat: cabecera con identidad, lista de mensajes e input. Sin marca de núcleo.
export function WebAgentPanel({ name, avatarUrl, messages, busy, onSend }: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState("");
  const submit = () => { const v = draft.trim(); if (!v || busy) return; setDraft(""); onSend(v); };
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-border p-4">
        {avatarUrl ? <img src={avatarUrl} alt={name} className="h-9 w-9 rounded-full object-cover" /> : <UserCircle className="h-9 w-9 text-muted-foreground" />}
        <span className="font-body font-bold text-foreground">{name}</span>
      </div>
      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        {messages.length === 0 && <p className="text-sm text-muted-foreground">{t("webAgentChatGreeting")}</p>}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <span className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{m.content}</span>
          </div>
        ))}
        {busy && <p className="text-sm text-muted-foreground">{t("webAgentChatTyping")}</p>}
      </div>
      <div className="flex items-center gap-2 border-t border-border p-3">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder={t("webAgentChatPlaceholder")} className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground" />
        <button type="button" onClick={submit} disabled={busy} aria-label={t("webAgentChatSend")}
          className="rounded-lg bg-primary p-2 text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
