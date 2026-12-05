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
// ser coherente y personal. El matcher determinista (SOLO match sólido) queda como red si la IA se cae.
// Escalera honesta cuando no hay destino: 1er fallo → pide detalle; 2do seguido → ticket (nunca basura).
export function useSophiaChat(t: T, locale: string, can: Can, role: string) {
  const [msgs, setMsgs] = usePersistentMsgs<Msg>("sophia.chat.v1", [{ me: false, body: t("sophiaGreeting") }]);
  const [body, setBody] = useState("");
  const [shot, setShot] = useState("");
  const [busy, setBusy] = useState(false);
  const [miss, setMiss] = useState(0);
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
      if (ai && ai.hits.length) { setMiss(0); const a = ans || t("sophiaHit"); const id = await logSophiaQuery(q, "hit_ia", ai.hits.map((h) => h.key), a); setMsgs((m) => [...m, { me: false, body: a, hits: ai.hits, logId: id ?? undefined }]); return; }
      if (ai && ai.kind !== "human" && ans) { setMiss(0); void logSophiaQuery(q, "charla", [], ans); setMsgs((m) => [...m, { me: false, body: ans }]); return; }
      if (ai === null) { // IA caída → red determinista (cero tokens, solo match sólido)
        const hits = searchNav(q, t, can);
        if (hits.length) { setMiss(0); const a = t("sophiaHit"); const id = await logSophiaQuery(q, "hit_determinista", hits.map((h) => h.key), a); setMsgs((m) => [...m, { me: false, body: a, hits, logId: id ?? undefined }]); return; }
      }
      if (ai?.kind !== "human" && miss === 0) { // 1er fallo (no es humano) → pedir detalle, SIN ticket ni basura
        setMiss(1); const a = t("sophiaClarify"); void logSophiaQuery(q, "sin_destino", [], a);
        setMsgs((m) => [...m, { me: false, body: a }]); return;
      }
      // human, o 2do fallo seguido → consultar con el equipo (ticket honesto visible en super-admin)
      setMiss(0);
      const opened = await createHelpRequest("question", q.slice(0, 120), `${q}\n\n${t("sophiaTicketOrigin")}`, pic);
      void escalateToTeam(q);
      const a = (ans ? `${ans}\n\n` : "") + (opened.ok ? t("sophiaEscalated") : t("sophiaNoHit"));
      void logSophiaQuery(q, opened.ok ? "escalado" : "sin_destino", [], a);
      setMsgs((m) => [...m, { me: false, body: a }]);
    } finally { setBusy(false); }
  }, [body, busy, shot, msgs, miss, t, can, locale, role, setMsgs]);
  return { msgs, body, setBody, shot, setShot, busy, send };
}
