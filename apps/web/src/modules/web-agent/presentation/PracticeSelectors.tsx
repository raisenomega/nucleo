import { Check } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CLIENT_TYPES } from "@web-agent/domain/client-types";
import type { ToneItem } from "@web-agent/domain/web-agent-tone.types";

type Props = {
  tones: ToneItem[];
  selectedClient: string | null;
  selectedTone: string | null;
  onPickClient: (id: string) => void;
  onPickTone: (id: string) => void;
};

function Row({ label, hint, on, onClick }: { label: string; hint?: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left ${on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
      <Check className={`h-3.5 w-3.5 shrink-0 ${on ? "text-primary" : "text-transparent"}`} />
      <span className="min-w-0"><span className="block truncate text-xs font-semibold text-foreground">{label}</span>{hint && <span className="block truncate text-[0.65rem] text-muted-foreground">{hint}</span>}</span>
    </button>
  );
}

// Panel lateral de la sesión: tipo de cliente (arriba) + tono de servicio (abajo). Misma altura del celular.
export function PracticeSelectors({ tones, selectedClient, selectedTone, onPickClient, onPickTone }: Props) {
  const { t, locale } = useI18n();
  return (
    <div className="flex h-[34rem] w-full max-w-[16rem] flex-col gap-3">
      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-background p-2">
        <p className="mb-1 px-1 text-[0.7rem] font-bold uppercase tracking-wide text-muted-foreground">{t("supAgentPracticeClient")}</p>
        <div className="flex-1 space-y-1 overflow-y-auto pr-0.5">
          {CLIENT_TYPES.map((c) => (
            <Row key={c.id} label={locale === "en" ? c.en : c.es} hint={c.hint} on={selectedClient === c.id} onClick={() => onPickClient(c.id)} />
          ))}
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-background p-2">
        <p className="mb-1 px-1 text-[0.7rem] font-bold uppercase tracking-wide text-muted-foreground">{t("supAgentPracticeTone")}</p>
        <div className="flex-1 space-y-1 overflow-y-auto pr-0.5">
          {tones.length === 0 && <p className="px-1 text-[0.7rem] text-muted-foreground">{t("supAgentToneEmpty")}</p>}
          {tones.map((tn) => (
            <Row key={tn.id} label={tn.name} hint={tn.whenToUse ?? undefined} on={selectedTone === tn.id} onClick={() => onPickTone(tn.id)} />
          ))}
        </div>
      </div>
    </div>
  );
}
