import { Check, Pencil, Plus, Trash2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { CLIENT_TYPES } from "@web-agent/domain/client-types";
import type { ToneItem } from "@web-agent/domain/web-agent-tone.types";

type Props = {
  tones: ToneItem[];
  selectedClient: string | null;
  selectedTone: string | null;
  onPickClient: (id: string) => void;
  onPickTone: (id: string) => void;
  onAddTone: () => void;
  onEditTone: (t: ToneItem) => void;
  onDeleteTone: (id: string) => void;
};

function Row({ label, hint, on, onClick }: { label: string; hint?: string; on: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left ${on ? "border-primary bg-primary/10" : "border-border hover:border-primary/40"}`}>
      <Check className={`h-3.5 w-3.5 shrink-0 ${on ? "text-primary" : "text-transparent"}`} />
      <span className="min-w-0"><span className="block truncate text-xs font-semibold text-foreground">{label}</span>{hint && <span className="block truncate text-[0.65rem] text-muted-foreground">{hint}</span>}</span>
    </button>
  );
}

// Panel derecho: tipo de cliente (arriba) + tono de servicio (abajo, con alta/editar/eliminar inline).
export function PracticeSelectors({ tones, selectedClient, selectedTone, onPickClient, onPickTone, onAddTone, onEditTone, onDeleteTone }: Props) {
  const { t, locale } = useI18n();
  return (
    <div className="flex h-[40rem] w-full max-w-[17rem] flex-col gap-3">
      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-background p-2">
        <p className="mb-1 px-1 text-[0.7rem] font-bold uppercase tracking-wide text-muted-foreground">{t("supAgentPracticeClient")}</p>
        <div className="flex-1 space-y-1 overflow-y-auto pr-0.5">
          {CLIENT_TYPES.map((c) => (<Row key={c.id} label={locale === "en" ? c.en : c.es} hint={c.hint} on={selectedClient === c.id} onClick={() => onPickClient(c.id)} />))}
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col rounded-xl border border-border bg-background p-2">
        <div className="mb-1 flex items-center justify-between px-1">
          <p className="text-[0.7rem] font-bold uppercase tracking-wide text-muted-foreground">{t("supAgentPracticeTone")}</p>
          <button type="button" onClick={onAddTone} aria-label={t("supAgentToneAdd")} className="rounded p-0.5 text-primary hover:bg-primary/10"><Plus className="h-3.5 w-3.5" /></button>
        </div>
        <div className="flex-1 space-y-1 overflow-y-auto pr-0.5">
          {tones.length === 0 && <p className="px-1 text-[0.7rem] text-muted-foreground">{t("supAgentToneEmpty")}</p>}
          {tones.map((tn) => (
            <div key={tn.id} className="flex items-center gap-1">
              <div className="min-w-0 flex-1"><Row label={tn.name} hint={tn.whenToUse ?? undefined} on={selectedTone === tn.id} onClick={() => onPickTone(tn.id)} /></div>
              <button type="button" onClick={() => onEditTone(tn)} aria-label={t("supAgentInstrEdit")} className="rounded p-1 text-muted-foreground hover:text-foreground"><Pencil className="h-3.5 w-3.5" /></button>
              <button type="button" onClick={() => onDeleteTone(tn.id)} aria-label={t("supAgentInstrDelete")} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
