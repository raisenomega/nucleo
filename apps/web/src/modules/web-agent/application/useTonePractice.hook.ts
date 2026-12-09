import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import type { IWebAgentTrainer, Turn } from "@web-agent/domain/web-agent-tone.types";

// Práctica de un tono (T.2): la IA hace de cliente, el dueño responde como vendedor; al final destila el ADN.
export function useTonePractice(toneId: string, trainer: IWebAgentTrainer) {
  const { locale } = useI18n();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let alive = true;
    setBusy(true);
    void trainer.clientReply(toneId, [], locale).then((msg) => {
      if (alive && msg) setTurns([{ from: "client", text: msg }]);
      if (alive) setBusy(false);
    });
    return () => { alive = false; };
  }, [toneId, locale, trainer]);

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    const next: Turn[] = [...turns, { from: "seller", text: clean }];
    setTurns(next);
    setBusy(true);
    const msg = await trainer.clientReply(toneId, next, locale);
    setBusy(false);
    if (msg) setTurns([...next, { from: "client", text: msg }]);
  }

  async function distill(): Promise<string> {
    setBusy(true);
    const adn = await trainer.distill(toneId, turns, locale);
    setBusy(false);
    return adn;
  }

  return { turns, busy, send, distill };
}
