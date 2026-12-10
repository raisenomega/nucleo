import { useEffect, useRef, useState } from "react";
import { AlertCircle, Send, UserRound } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { Turn } from "@web-agent/domain/web-agent-tone.types";

type Props = { title: string; subtitle: string; turns: Turn[]; busy: boolean; error: string | null; onSend: (t: string) => void };

// Pantalla de chat del celular: arriba el AGENTE-cliente, abajo el SERVICIO (vos). Enter envía.
// Auto-scroll: al entrar un mensaje nuevo baja solo al final, sin que tengas que buscar la respuesta.
export function PhoneChatScreen({ title, subtitle, turns, busy, error, onSend }: Props) {
  const { t } = useI18n();
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [turns, busy, error]);
  const submit = () => { const v = draft.trim(); if (!v || busy) return; setDraft(""); onSend(v); };
  return (
    <>
      <div className="flex items-center gap-2 border-b border-border bg-muted/40 px-3 py-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/15 text-primary"><UserRound className="h-4 w-4" /></span>
        <span className="min-w-0"><span className="block truncate text-xs font-bold text-foreground">{title}</span><span className="block truncate text-[0.65rem] text-muted-foreground">{subtitle}</span></span>
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-3 py-3">
        {turns.map((m, i) => (
          <div key={i} className={m.from === "seller" ? "flex justify-end" : "flex justify-start"}>
            <span className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-xs ${m.from === "seller" ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted text-foreground"}`}>{m.text}</span>
          </div>
        ))}
        {busy && <p className="text-[0.65rem] text-muted-foreground">{t("webAgentChatTyping")}</p>}
        {error && <p className="flex items-start gap-1 text-[0.65rem] text-destructive"><AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />{error}</p>}
        <div ref={endRef} />
      </div>
      <div className="flex items-center gap-2 border-t border-border p-2">
        <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          placeholder={t("supAgentPracticeReply")} className="flex-1 rounded-full border border-border bg-card px-3 py-1.5 text-xs" />
        <button type="button" onClick={submit} disabled={busy} aria-label={t("webAgentChatSend")} className="rounded-full bg-primary p-2 text-primary-foreground disabled:opacity-50"><Send className="h-3.5 w-3.5" /></button>
      </div>
    </>
  );
}
