import { Trash2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { setStepStatus, assignStep, removeStep, type HelpStep } from "@shared/support/help-steps";
import type { Dev } from "@shared/support/admin-devs";
import type { TranslationKey } from "@shared/i18n/translations.keys";

const ST: { v: string; k: TranslationKey }[] = [{ v: "todo", k: "hcStepTodo" }, { v: "doing", k: "hcStepDoing" }, { v: "done", k: "hcStepDone" }];
const sel = "rounded border border-border bg-background px-1 py-0.5 text-[11px] text-foreground";

// Una fila de paso: título + estado (select) + asignado (select del equipo dev) + borrar.
export function HelpStepRow({ step, devs, onChanged }: { step: HelpStep; devs: Dev[]; onChanged: () => void }) {
  const { t } = useI18n();
  const status = async (v: string) => { if (await setStepStatus(step.id, v)) onChanged(); };
  const assign = async (v: string) => { if (await assignStep(step.id, v || null)) onChanged(); };
  const del = async () => { if (await removeStep(step.id)) onChanged(); };
  return (
    <div className="rounded border border-border bg-card p-2">
      <div className="flex items-start justify-between gap-1">
        <p className="min-w-0 flex-1 text-xs text-foreground">{step.title}</p>
        <button type="button" aria-label={t("secRemove")} onClick={() => void del()} className="shrink-0 text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-1">
        <select value={step.status} onChange={(e) => void status(e.target.value)} className={sel}>
          {ST.map((s) => <option key={s.v} value={s.v}>{t(s.k)}</option>)}
        </select>
        <select value={step.assignee_id ?? ""} onChange={(e) => void assign(e.target.value)} className={`min-w-0 flex-1 ${sel}`}>
          <option value="">{t("hcUnassigned")}</option>
          {devs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </div>
    </div>
  );
}
