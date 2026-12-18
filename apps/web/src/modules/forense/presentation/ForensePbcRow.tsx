import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import type { PbcItem } from "@forense/domain/pbc-list";

const STATUSES = ["pending", "in_progress", "ready", "na"] as const;
const DOT: Record<string, string> = {
  pending: "bg-muted-foreground/40", in_progress: "bg-sky-500", ready: "bg-emerald-500", na: "bg-muted-foreground/20",
};

// FF-11c.2 · Fila de un item PBC: codigo + descripcion (por idioma) + marca Auto (derivable del GL) + selector
// de estado Listo/Pendiente (solo si canAct; el gate real is_ceo_or_above vive en la RPC). Default 'pending'.
export function ForensePbcRow({
  item, status, canAct, busy, onSet,
}: {
  item: PbcItem; status: string; canAct: boolean; busy: boolean; onSet: (code: string, status: string) => void;
}) {
  const { t, locale } = useI18n();
  const label = locale === "en" ? item.en : item.es;
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-2.5">
      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${DOT[status] ?? DOT.pending}`} />
      <span className="text-xs font-bold text-muted-foreground">{item.code}</span>
      <span className="text-sm text-foreground">{label}</span>
      {item.auto && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{t("forenseCloseAuto")}</span>}
      {canAct
        ? <select value={status} disabled={busy} onChange={(e) => onSet(item.code, e.target.value)} className="ml-auto rounded-lg border border-border bg-background px-2 py-1 text-xs text-foreground">
            {STATUSES.map((s) => (<option key={s} value={s}>{t(`forensePbcStatus_${s}` as TranslationKey)}</option>))}
          </select>
        : <span className="ml-auto text-xs text-muted-foreground">{t(`forensePbcStatus_${status}` as TranslationKey)}</span>}
    </div>
  );
}
