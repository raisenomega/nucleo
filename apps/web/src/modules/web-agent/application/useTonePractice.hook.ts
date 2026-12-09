import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import type { IWebAgentTrainer, Turn } from "@web-agent/domain/web-agent-tone.types";

// Práctica de un tono (T.2/T.3): la IA hace de cliente del TIPO elegido; el dueño responde como vendedor.
// Arranca sola (el cliente escribe primero) y SIEMPRE muestra el error si algo falla (fin del "no veo respuesta").
export function useTonePractice(toneId: string, clientType: string, trainer: IWebAgentTrainer) {
  const { locale } = useI18n();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setTurns([]); setError(null);
    if (!toneId || !clientType) { setBusy(false); return; }
    setBusy(true);
    void trainer.clientReply(toneId, clientType, [], locale).then((r) => {
      if (!alive) return;
      setBusy(false); setError(r.error);
      if (r.text) setTurns([{ from: "client", text: r.text }]);
    });
    return () => { alive = false; };
  }, [toneId, clientType, locale, trainer]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    const next: Turn[] = [...turns, { from: "seller", text: clean }];
    setTurns(next); setBusy(true); setError(null);
    const r = await trainer.clientReply(toneId, clientType, next, locale);
    setBusy(false); setError(r.error);
    if (r.text) setTurns([...next, { from: "client", text: r.text }]);
  }

  async function distill(): Promise<string> {
    setBusy(true); setError(null);
    const r = await trainer.distill(toneId, turns, locale);
    setBusy(false); setError(r.error);
    return r.text;
  }

  return { turns, busy, error, send, distill };
}
