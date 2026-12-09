import { useState } from "react";
import { Save, Sparkles } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CLIENT_TYPES } from "@web-agent/domain/client-types";
import type { ToneItem } from "@web-agent/domain/web-agent-tone.types";
import type { PracticeSessionInput } from "@web-agent/domain/web-agent-practice.types";
import { useTonePractice } from "@web-agent/application/useTonePractice.hook";
import { webAgentTrainer } from "@web-agent/infrastructure/webAgentTrain.api";
import { PhoneShell } from "@web-agent/presentation/PhoneShell";
import { PhoneChatScreen } from "@web-agent/presentation/PhoneChatScreen";
import { PracticeSelectors } from "@web-agent/presentation/PracticeSelectors";

type Props = { tones: ToneItem[]; initialToneId: string | null; onSaveSession: (i: PracticeSessionInput) => void; onDistilled: () => void };

// Zona interactiva: celular (chat vivo) + selectores (tipo de cliente / tono) + guardar/destilar.
export function PracticePanel({ tones, initialToneId, onSaveSession, onDistilled }: Props) {
  const { t, locale } = useI18n();
  const [client, setClient] = useState<string | null>(null);
  const [tone, setTone] = useState<string | null>(initialToneId);
  const ct = CLIENT_TYPES.find((c) => c.id === client);
  const clientLabel = ct ? (locale === "en" ? ct.en : ct.es) : "";
  const clientHint = ct ? `${clientLabel} — ${ct.hint}` : "";
  const toneName = tones.find((x) => x.id === tone)?.name ?? "";
  const p = useTonePractice(tone ?? "", clientHint, webAgentTrainer);
  const save = () => onSaveSession({ toneId: tone, toneName: toneName || null, clientType: clientLabel || null, title: null, transcript: p.turns });
  const distill = async () => { const adn = await p.distill(); if (adn) onDistilled(); };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-start justify-center gap-4 lg:justify-start">
        <PhoneShell>
          <PhoneChatScreen title={clientLabel || t("supAgentPracticePick")} subtitle={toneName || t("supAgentPracticeTone")} turns={p.turns} busy={p.busy} error={p.error} onSend={p.send} />
        </PhoneShell>
        <PracticeSelectors tones={tones} selectedClient={client} selectedTone={tone} onPickClient={setClient} onPickTone={setTone} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={save} disabled={p.turns.length < 2} className="flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-bold text-primary-foreground disabled:opacity-50">
          <Save className="h-4 w-4" /> {t("supAgentPracticeSave")}
        </button>
        <button type="button" onClick={() => void distill()} disabled={p.turns.length < 2 || p.busy} className="flex items-center gap-1.5 rounded-lg bg-foreground px-3 py-2 text-xs font-bold text-background disabled:opacity-50">
          <Sparkles className="h-4 w-4" /> {t("supAgentDistill")}
        </button>
      </div>
    </div>
  );
}
