import { useEffect, useRef } from "react";
import { Send, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { useSession } from "@shared/providers/SessionProvider";
import { SupportScreenshot } from "@shared/support/SupportScreenshot";
import { useSophiaChat } from "@shared/support/useSophiaChat.hook";
import { logSophiaClick } from "@shared/support/sophia-log";

// Modo Sophia (autónomo): UI del chat. El cerebro IA-primero (conversa → guía preciso → escala) y la
// telemetría viven en useSophiaChat. Auto-scroll al último mensaje. Fail-safe: ante fallo real, escala.
export function SophiaChat({ onClose }: { onClose: () => void }) {
  const { t, locale } = useI18n();
  const { can } = useModuleAccess();
  const { session } = useSession();
  const { msgs, body, setBody, shot, setShot, busy, send } = useSophiaChat(t, locale, can, session?.role ?? "");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs, busy]);
  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[85%] ${m.me ? "self-end" : "self-start"}`}>
            <div className={`rounded-lg px-3 py-2 text-sm text-foreground ${m.me ? "bg-primary/10" : "bg-secondary"}`}>{m.body}</div>
            {m.hits?.map((h) => (
              <div key={`${h.to}:${h.key}`}>
                <Link to={h.to} onClick={() => { if (m.logId) void logSophiaClick(m.logId, h.key); onClose(); }}
                  className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-border bg-background px-3 py-2 text-sm hover:bg-secondary">
                  <span className="min-w-0 truncate"><span className="font-semibold text-foreground">{t(h.key)}</span> <span className="text-xs text-muted-foreground">· {t(h.group)}</span></span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" />
                </Link>
                {h.hint ? <p className="mt-0.5 px-1 text-xs text-muted-foreground">{t(h.hint)}</p> : null}
              </div>
            ))}
          </div>
        ))}
        {busy ? <p className="self-start px-1 text-xs text-muted-foreground">{t("sophiaThinking")}</p> : null}
        <div ref={end} />
      </div>
      <SupportScreenshot shot={shot} onShot={setShot} />
      <div className="flex items-end gap-2 rounded-lg border border-border bg-background px-2 py-1.5">
        <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={2} placeholder={t("sophiaPlaceholder")}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(); } }}
          className="min-w-0 flex-1 resize-none bg-transparent px-1 py-1 text-sm text-foreground outline-none" />
        <button type="button" onClick={() => void send()} disabled={!body.trim() || busy} aria-label={t("supportSend")}
          className="flex shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
