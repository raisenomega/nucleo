import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import type { OpenItem } from "@forense/domain/bs-reconciliation";

const BADGE: Record<string, string> = {
  open: "bg-amber-50 text-amber-700",
  in_progress: "bg-sky-50 text-sky-700",
  escalated: "bg-rose-50 text-rose-700",
  resolved: "bg-emerald-50 text-emerald-700",
  written_off: "bg-muted text-muted-foreground",
};

// FF-11a.2 · Fila de partida abierta: descripcion, cuenta, monto, antiguedad, estado + accion dura
// (Resolver / Escalar) solo si no esta cerrada y el usuario puede accionar (is_ceo_or_above en la RPC).
export function ForenseOpenItemRow({
  it, canAct, busy, onAct,
}: {
  it: OpenItem; canAct: boolean; busy: boolean; onAct: (id: string, status: string) => void;
}) {
  const { t } = useI18n();
  const closed = it.status === "resolved" || it.status === "written_off";
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-3">
      <span className="text-sm text-foreground">{it.item_description}</span>
      <span className="text-xs text-muted-foreground">{it.account_code}{it.account_name ? ` · ${it.account_name}` : ""}</span>
      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-bold text-primary">{formatCurrency(it.amount)}</span>
      <span className="text-xs text-muted-foreground">{it.age_days}d</span>
      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${BADGE[it.status] ?? "bg-muted text-muted-foreground"}`}>{t(`forenseOiStatus_${it.status}` as TranslationKey)}</span>
      {canAct && !closed && (
        <span className="ml-auto flex gap-2">
          <button type="button" disabled={busy} onClick={() => onAct(it.id, "resolved")} className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground disabled:opacity-40">{t("forenseOiResolve")}</button>
          <button type="button" disabled={busy} onClick={() => onAct(it.id, "escalated")} className="rounded-full border border-border px-3 py-1 text-xs font-bold text-foreground disabled:opacity-40">{t("forenseOiEscalate")}</button>
        </span>
      )}
    </div>
  );
}
