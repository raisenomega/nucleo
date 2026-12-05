import { useCallback, useState } from "react";
import type { TranslationKey } from "@shared/i18n";
import { searchNav, type NavHit } from "@shared/support/support-nav-search";
import { sophiaAsk } from "@shared/support/sophia-ai";
import { escalateToTeam } from "@shared/support/sophia-escalate";
import { createHelpRequest } from "@shared/support/create-help-request";
import { usePersistentMsgs } from "@shared/support/usePersistentMsgs.hook";
import { logSophiaQuery } from "@shared/support/sophia-log";

export type Msg = { me: boolean; body: string; hits?: NavHit[]; logId?: string };
type T = (k: TranslationKey) => string;
type Can = (mod: string, perm?: "view") => boolean;

// Cerebro de Sophia IA-PRIMERO: la LLM (Sonnet, sandbox sellado) decide SIEMPRE — conversa amable, pregunta
// para entender, guía preciso a destinos (kind=nav→chips) o escala (kind=human). Recibe rol + historial para
// ser coherente y personal. El matcher determinista queda SOLO como red si la IA se cae. Cada turno se registra.
export function useSophiaChat(t: T, locale: string, can: Can, role: string) {
  const [msgs, setMsgs] = usePersistentMsgs<Msg>("sophia.chat.v1", [{ me: false, body: t("sophiaGreeting") }]);
  const [body, setBody] = useState("");
  const [shot, setShot] = useState("");
  const [busy, setBusy] = useState(false);
  const send = useCallback(async () => {
    const q = body.trim();
    if (!q || busy) return;
    const pic = shot;
    const history = msgs.map((m) => ({ role: m.me ? "user" : "assistant", content: m.body }));
    setBody(""); setShot("");
    setMsgs((m) => [...m, { me: true, body: q }]);
    setBusy(true);
    try {
      const ai = await sophiaAsk(q, t, can, locale, role, history).catch(() => null);
      const ans = ai?.answer ?? "";
      if (ai && ai.hits.length) { const a = ans || t("sophiaHit"); const id = await logSophiaQuery(q, "hit_ia", ai.hits.map((h) => h.key), a); setMsgs((m) => [...m, { me: false, body: a, hits: ai.hits, logId: id ?? undefined }]); return; }
      if (ai && ai.kind !== "human" && ans) { void logSophiaQuery(q, "charla", [], ans); setMsgs((m) => [...m, { me: false, body: ans }]); return; }
      if (ai === null) { // IA caída → red determinista (cero tokens) para no dejar al usuario sin guía
        const hits = searchNav(q, t, can);
        if (hits.length) { const a = t("sophiaHit"); const id = await logSophiaQuery(q, "hit_determinista", hits.map((h) => h.key), a); setMsgs((m) => [...m, { me: false, body: a, hits, logId: id ?? undefined }]); return; }
      }
      // human, IA sin respuesta usable, o IA caída sin match → persona del equipo (honesto, sin saludo fijo)
      const opened = await createHelpRequest("question", q.slice(0, 120), `${q}\n\n${t("sophiaTicketOrigin")}`, pic);
      void escalateToTeam(q);
      const a = (ans ? `${ans}\n\n` : "") + (opened.ok ? t("sophiaTicketOpened") : t("sophiaNoHit"));
      void logSophiaQuery(q, opened.ok ? "escalado" : "sin_destino", [], a);
      setMsgs((m) => [...m, { me: false, body: a }]);
    } finally { setBusy(false); }
  }, [body, busy, shot, msgs, t, can, locale, role, setMsgs]);
  return { msgs, body, setBody, shot, setShot, busy, send };
}
