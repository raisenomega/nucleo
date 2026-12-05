import { useState } from "react";
import { Send, ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { SupportScreenshot } from "@shared/support/SupportScreenshot";
import { searchNav, type NavHit } from "@shared/support/support-nav-search";
import { sophiaAsk } from "@shared/support/sophia-ai";
import { escalateToTeam } from "@shared/support/sophia-escalate";
import { createHelpRequest } from "@shared/support/create-help-request";
import { usePersistentMsgs } from "@shared/support/usePersistentMsgs.hook";
import { logSophiaQuery } from "@shared/support/sophia-log";

type Msg = { me: boolean; body: string; hits?: NavHit[] };

// Modo Sophia (autónomo). Cerebro en CAPAS: (1) determinista (cero tokens) busca en el mapa de navegación y
// responde los destinos que calzan; (2) si no hay match, IA acotada (S3.5a, sandbox sin datos/tools) guía igual;
// (3) si la IA tampoco resuelve, escala a un ticket real. Respeta permisos. Fail-safe: ante cualquier fallo, ticket.
export function SophiaChat({ onClose }: { onClose: () => void }) {
  const { t, locale } = useI18n();
  const { can } = useModuleAccess();
  const [msgs, setMsgs] = usePersistentMsgs<Msg>("sophia.chat.v1", [{ me: false, body: t("sophiaGreeting") }]);
  const [body, setBody] = useState("");
  const [shot, setShot] = useState("");
  const [busy, setBusy] = useState(false);
  const send = async () => {
    const q = body.trim();
    if (!q || busy) return;
    const pic = shot;
    setBody(""); setShot("");
    setMsgs((m) => [...m, { me: true, body: q }]);
    const hits = searchNav(q, t, can);
    if (hits.length) { void logSophiaQuery(q, "hit_determinista", hits.map((h) => h.key)); setMsgs((m) => [...m, { me: false, body: t("sophiaHit"), hits }]); return; }
    setBusy(true);
    // Capa 2: IA acotada. Si resuelve con destinos, guía con chips; si no, cae al ticket (fail-safe).
    const ai = await sophiaAsk(q, t, can, locale).catch(() => null);
    if (ai && ai.hits.length) { void logSophiaQuery(q, "hit_ia", ai.hits.map((h) => h.key)); setMsgs((m) => [...m, { me: false, body: ai.answer || t("sophiaHit"), hits: ai.hits }]); setBusy(false); return; }
    // Capa 3: fuera de alcance → ticket real (como modo humano) + telemetría al backlog. Sin fricción.
    const opened = await createHelpRequest("question", q.slice(0, 120), `${q}\n\n${t("sophiaTicketOrigin")}`, pic);
    void escalateToTeam(q); void logSophiaQuery(q, opened.ok ? "escalado" : "sin_destino", []);
    const prefix = ai && ai.answer ? `${ai.answer}\n\n` : "";
    setMsgs((m) => [...m, { me: false, body: prefix + (opened.ok ? t("sophiaTicketOpened") : t("sophiaNoHit")) }]);
    setBusy(false);
  };
  return (
    <div className="mt-3 flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto">
        {msgs.map((m, i) => (
          <div key={i} className={`max-w-[85%] ${m.me ? "self-end" : "self-start"}`}>
            <div className={`rounded-lg px-3 py-2 text-sm text-foreground ${m.me ? "bg-primary/10" : "bg-secondary"}`}>{m.body}</div>
            {m.hits?.map((h) => (
              <div key={`${h.to}:${h.key}`}>
                <Link to={h.to} onClick={onClose}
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
