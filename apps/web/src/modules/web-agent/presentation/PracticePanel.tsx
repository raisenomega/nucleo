import { useState } from "react";
import { useI18n } from "@shared/i18n";
import { useToast } from "@shared/providers/toast-context";
import { CLIENT_TYPES } from "@web-agent/domain/client-types";
import type { ToneItem } from "@web-agent/domain/web-agent-tone.types";
import { useTonePractice } from "@web-agent/application/useTonePractice.hook";
import { usePracticeSessions } from "@web-agent/application/usePracticeSessions.hook";
import { webAgentTrainer } from "@web-agent/infrastructure/webAgentTrain.api";
import { supabaseWebAgentPracticeRepository } from "@web-agent/infrastructure/supabase-web-agent-practice.repository";
import { PhoneShell } from "@web-agent/presentation/PhoneShell";
import { PhoneChatScreen } from "@web-agent/presentation/PhoneChatScreen";
import { PracticeSelectors } from "@web-agent/presentation/PracticeSelectors";
import { PracticeSidebar } from "@web-agent/presentation/PracticeSidebar";

type Props = {
  tones: ToneItem[]; initialToneId: string | null; onDistilledTone: () => void;
  onAddTone: () => void; onEditTone: (t: ToneItem) => void; onDeleteTone: (id: string) => void;
};

// Pantalla única: hilos (izq) · celular grande + botones lado a lado (centro) · selectores+tonos (der).
export function PracticePanel({ tones, initialToneId, onDistilledTone, onAddTone, onEditTone, onDeleteTone }: Props) {
  const { t, locale } = useI18n();
  const toast = useToast();
  const [client, setClient] = useState<string | null>(null);
  const [tone, setTone] = useState<string | null>(initialToneId);
  const ct = CLIENT_TYPES.find((c) => c.id === client);
  const clientLabel = ct ? (locale === "en" ? ct.en : ct.es) : "";
  const clientHint = ct ? `${clientLabel} — ${ct.hint}` : "";
  const toneName = tones.find((x) => x.id === tone)?.name ?? "";
  const p = useTonePractice(tone ?? "", clientHint, webAgentTrainer);
  const s = usePracticeSessions(supabaseWebAgentPracticeRepository);
  const save = async () => {
    const ok = await s.save({ toneId: tone, toneName: toneName || null, clientType: clientLabel || null, title: null, transcript: p.turns });
    if (ok) toast.success(t("supAgentPracticeSavedOk"));
  };
  const distill = async () => { const adn = await p.distill(); if (adn) { onDistilledTone(); toast.success(t("supAgentDistilledOk")); } };
  const canAct = p.turns.length >= 2;
  return (
    <div className="flex flex-wrap items-start justify-center gap-4 xl:flex-nowrap xl:justify-between">
      <PracticeSidebar items={s.items} error={s.error} canAct={canAct} busy={p.busy} onRename={s.rename} onDelete={s.remove} onSave={() => void save()} onDistill={() => void distill()} />
      <PhoneShell>
        <PhoneChatScreen title={clientLabel || t("supAgentPracticePick")} subtitle={toneName || t("supAgentPracticeTone")} turns={p.turns} busy={p.busy} error={p.error} onSend={p.send} />
      </PhoneShell>
      <PracticeSelectors tones={tones} selectedClient={client} selectedTone={tone} onPickClient={setClient} onPickTone={setTone} onAddTone={onAddTone} onEditTone={onEditTone} onDeleteTone={onDeleteTone} />
    </div>
  );
}
