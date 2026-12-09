import { ArrowLeft, GraduationCap } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { ToneItem } from "@web-agent/domain/web-agent-tone.types";
import { usePracticeSessions } from "@web-agent/application/usePracticeSessions.hook";
import { supabaseWebAgentPracticeRepository } from "@web-agent/infrastructure/supabase-web-agent-practice.repository";
import { PracticePanel } from "@web-agent/presentation/PracticePanel";
import { PracticeSavedRows } from "@web-agent/presentation/PracticeSavedRows";

type Props = { tones: ToneItem[]; initialToneId: string | null; onBack: () => void; onSaved: () => void };

// Pantalla de PRÁCTICA (T.3): el agente hace de cliente, vos de servicio; guardás el hilo en fila.
export function AgentTonePractice({ tones, initialToneId, onBack, onSaved }: Props) {
  const { t } = useI18n();
  const s = usePracticeSessions(supabaseWebAgentPracticeRepository);
  const onSaveSession = async (input: Parameters<typeof s.save>[0]) => { await s.save(input); };
  const onDistilled = () => { onSaved(); s.reload(); };
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="mb-3 flex items-center gap-2">
        <button type="button" onClick={onBack} aria-label={t("backBtn")} className="rounded-lg border border-border p-1.5 text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /></button>
        <GraduationCap className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-bold text-foreground">{t("supAgentPractice")}</h3>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">{t("supAgentPracticeHint")}</p>
      <PracticePanel tones={tones} initialToneId={initialToneId} onSaveSession={onSaveSession} onDistilled={onDistilled} />
      {s.error && <p className="mt-3 text-xs text-destructive">{s.error}</p>}
      <div className="mt-5">
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">{t("supAgentPracticeSaved")}</h4>
        <PracticeSavedRows items={s.items} onRename={s.rename} onDelete={s.remove} />
      </div>
    </div>
  );
}
