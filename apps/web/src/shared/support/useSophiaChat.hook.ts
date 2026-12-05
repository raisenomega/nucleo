import { useCallback, useState } from "react";
import type { TranslationKey } from "@shared/i18n";
import { searchNav, type NavHit } from "@shared/support/support-nav-search";
import { sophiaAsk } from "@shared/support/sophia-ai";
import { escalateToTeam } from "@shared/support/sophia-escalate";
import { createHelpRequest } from "@shared/support/create-help-request";
import { usePersistentMsgs } from "@shared/support/usePersistentMsgs.hook";
import { logSophiaQuery } from "@shared/support/sophia-log";
import { isGreeting } from "@shared/support/sophia-intent";

export type Msg = { me: boolean; body: string; hits?: NavHit[] };
type T = (k: TranslationKey) => string;
type Can = (mod: string, perm?: "view") => boolean;

// Cerebro de Sophia (autónomo) en CAPAS, con conversación amable que NO dispara acción: (0) saludo/charla
// corta determinista → cálido, sin ticket; (1) matcher determinista → chips; (2) IA acotada que clasifica
// intención (nav→chips · charla→responde sin acción · human→escala); (3) human/IA-caída → ticket real.
// Cada turno se registra (texto + resultado + respuesta) para medir que conversa sin forzar acción.
export function useSophiaChat(t: T, locale: string, can: Can) {
  const [msgs, setMsgs] = usePersistentMsgs<Msg>("sophia.chat.v1", [{ me: false, body: t("sophiaGreeting") }]);
  const [body, setBody] = useState("");
  const [shot, setShot] = useState("");
  const [busy, setBusy] = useState(false);
  const send = useCallback(async () => {
    const q = body.trim();
    if (!q || busy) return;
    const pic = shot;
    setBody(""); setShot("");
    setMsgs((m) => [...m, { me: true, body: q }]);
    const greet = isGreeting(q); // saludo/charla: salta el matcher (no chips flojos) pero SÍ va a la IA (respuesta variada)
    const hits = greet ? [] : searchNav(q, t, can);
    if (hits.length) { const a = t("sophiaHit"); void logSophiaQuery(q, "hit_determinista", hits.map((h) => h.key), a); setMsgs((m) => [...m, { me: false, body: a, hits }]); return; }
    setBusy(true);
    const ai = await sophiaAsk(q, t, can, locale).catch(() => null);
    if (ai && ai.hits.length) { const a = ai.answer || t("sophiaHit"); void logSophiaQuery(q, "hit_ia", ai.hits.map((h) => h.key), a); setMsgs((m) => [...m, { me: false, body: a, hits: ai.hits }]); setBusy(false); return; }
    if (ai && ai.kind !== "human") { const a = ai.answer || t("sophiaGreetBack"); void logSophiaQuery(q, "charla", [], a); setMsgs((m) => [...m, { me: false, body: a }]); setBusy(false); return; }
    if (!ai && greet) { const a = t("sophiaGreetBack"); void logSophiaQuery(q, "charla", [], a); setMsgs((m) => [...m, { me: false, body: a }]); setBusy(false); return; } // IA caída + saludo → cálido, sin ticket
    const opened = await createHelpRequest("question", q.slice(0, 120), `${q}\n\n${t("sophiaTicketOrigin")}`, pic);
    void escalateToTeam(q);
    const a = (ai && ai.answer ? `${ai.answer}\n\n` : "") + (opened.ok ? t("sophiaTicketOpened") : t("sophiaNoHit"));
    void logSophiaQuery(q, opened.ok ? "escalado" : "sin_destino", [], a);
    setMsgs((m) => [...m, { me: false, body: a }]); setBusy(false);
  }, [body, busy, shot, t, can, locale, setMsgs]);
  return { msgs, body, setBody, shot, setShot, busy, send };
}
