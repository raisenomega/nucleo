import { useEffect, useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { listSteps, addStep, type HelpStep } from "@shared/support/help-steps";
import { HelpStepRow } from "@shared/support/admin/HelpStepRow";
import type { Dev } from "@shared/support/admin-devs";

// Panel derecho del caso: secuencia de pasos/seguimiento del ticket (lado DEV).
export function HelpSteps({ requestId, devs }: { requestId: string; devs: Dev[] }) {
  const { t } = useI18n();
  const [steps, setSteps] = useState<HelpStep[] | null>(null);
  const [title, setTitle] = useState("");
  const load = () => void listSteps(requestId).then(setSteps);
  useEffect(load, [requestId]);
  const add = async () => { if (title.trim() && await addStep(requestId, title)) { setTitle(""); load(); } };
  return (
    <div className="space-y-2 rounded-lg border border-border bg-background p-3">
      <p className="text-xs font-semibold text-foreground">{t("hcSteps")}</p>
      {steps === null ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        : steps.length === 0 ? <p className="text-xs text-muted-foreground">{t("hcNoSteps")}</p>
        : steps.map((s) => <HelpStepRow key={s.id} step={s} devs={devs} onChanged={load} />)}
      <div className="flex items-center gap-1 pt-1">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("hcStepPh")}
          onKeyDown={(e) => { if (e.key === "Enter") void add(); }}
          className="min-w-0 flex-1 rounded border border-border bg-background px-2 py-1 text-xs text-foreground" />
        <button type="button" aria-label={t("hcSteps")} onClick={() => void add()} disabled={!title.trim()}
          className="shrink-0 rounded bg-primary p-1.5 text-primary-foreground disabled:opacity-50"><Plus className="h-3.5 w-3.5" /></button>
      </div>
    </div>
  );
}
