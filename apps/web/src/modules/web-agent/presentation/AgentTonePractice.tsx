import { ArrowLeft, GraduationCap } from "lucide-react";
import { useI18n } from "@shared/i18n";
import type { ToneItem } from "@web-agent/domain/web-agent-tone.types";
import { PracticePanel } from "@web-agent/presentation/PracticePanel";

type Props = { tones: ToneItem[]; initialToneId: string | null; onBack: () => void; onSaved: () => void };

// Pantalla de PRÁCTICA (T.3): el agente hace de cliente, vos de servicio; todo en una sola pantalla.
export function AgentTonePractice({ tones, initialToneId, onBack, onSaved }: Props) {
  const { t } = useI18n();
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="mb-3 flex items-center gap-2">
        <button type="button" onClick={onBack} aria-label={t("backBtn")} className="rounded-lg border border-border p-1.5 text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /></button>
        <GraduationCap className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-bold text-foreground">{t("supAgentPractice")}</h3>
      </div>
      <p className="mb-3 text-xs text-muted-foreground">{t("supAgentPracticeHint")}</p>
      <PracticePanel tones={tones} initialToneId={initialToneId} onDistilledTone={onSaved} />
    </div>
  );
}
