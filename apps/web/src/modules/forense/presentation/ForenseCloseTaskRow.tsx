import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import type { CloseTask } from "@forense/domain/month-end-close";

const STATUSES = ["pending", "in_progress", "done", "blocked", "na"] as const;
const DOT: Record<string, string> = {
  pending: "bg-muted-foreground/40", in_progress: "bg-sky-500", done: "bg-emerald-500",
  blocked: "bg-rose-500", na: "bg-muted-foreground/20",
};

// FF-11b.2 · Fila de una tarea del cierre: codigo + descripcion (por idioma) + marca Auto + selector de estado
// (solo si canAct; el gate real is_ceo_or_above vive en la RPC). El estado por defecto es 'pending'.
export function ForenseCloseTaskRow({
  task, status, canAct, busy, onSet,
}: {
  task: CloseTask; status: string; canAct: boolean; busy: boolean; onSet: (code: string, status: string) => void;
}) {
  const { t, locale } = useI18n();
  const label = locale === "en" ? task.en : task.es;
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-2.5">
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[status] ?? DOT.pending}`} />
      <span className="text-xs font-bold text-muted-foreground">{task.code}</span>
      <span className="text-sm text-foreground">{label}</span>
      {task.auto && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{t("forenseCloseAuto")}</span>}
      {canAct
        ? <select value={status} disabled={busy} onChange={(e) => onSet(task.code, e.target.value)} className="ml-auto rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground">
            {STATUSES.map((s) => (<option key={s} value={s}>{t(`forenseCloseStatus_${s}` as TranslationKey)}</option>))}
          </select>
        : <span className="ml-auto text-xs text-muted-foreground">{t(`forenseCloseStatus_${status}` as TranslationKey)}</span>}
    </div>
  );
}
