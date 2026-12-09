import { useState } from "react";
import { Send, Sparkles } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CenteredModal } from "@shared/components/CenteredModal";
import { useTonePractice } from "@web-agent/application/useTonePractice.hook";
import { webAgentTrainer } from "@web-agent/infrastructure/webAgentTrain.api";

type Props = { toneId: string; toneName: string; onClose: () => void; onSaved: () => void };

// Modal de práctica: la IA hace de cliente, el dueño responde como vendedor; "Destilar ADN" guarda el estilo.
export function AgentTonePractice({ toneId, toneName, onClose, onSaved }: Props) {
  const { t } = useI18n();
  const p = useTonePractice(toneId, webAgentTrainer);
  const [draft, setDraft] = useState("");
  const submit = () => { const v = draft.trim(); if (!v || p.busy) return; setDraft(""); void p.send(v); };
  const onDistill = async () => { const adn = await p.distill(); if (adn) { onSaved(); onClose(); } };
  return (
    <CenteredModal title={`${t("supAgentPractice")} · ${toneName}`} icon={<Sparkles className="h-4 w-4" />} onClose={onClose} closeLabel={t("cancelBtn")}>
      <div className="flex h-[26rem] flex-col">
        <p className="mb-2 text-xs text-muted-foreground">{t("supAgentPracticeHint")}</p>
        <div className="flex-1 space-y-2 overflow-y-auto rounded-lg border border-border p-3">
          {p.turns.map((m, i) => (
            <div key={i} className={m.from === "seller" ? "flex justify-end" : "flex justify-start"}>
              <span className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${m.from === "seller" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"}`}>{m.text}</span>
            </div>
          ))}
          {p.busy && <p className="text-xs text-muted-foreground">{t("webAgentChatTyping")}</p>}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
            placeholder={t("supAgentPracticeReply")} className="flex-1 rounded-lg border border-border bg-card px-3 py-2 text-sm" />
          <button type="button" onClick={submit} disabled={p.busy} aria-label={t("webAgentChatSend")} className="rounded-lg bg-primary p-2 text-primary-foreground disabled:opacity-50"><Send className="h-4 w-4" /></button>
        </div>
        <button type="button" onClick={() => void onDistill()} disabled={p.busy || p.turns.length < 2}
          className="mt-2 flex items-center justify-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-xs font-bold text-background disabled:opacity-50">
          <Sparkles className="h-4 w-4" /> {t("supAgentDistill")}
        </button>
      </div>
    </CenteredModal>
  );
}
