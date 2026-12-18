import { FileWarning } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import type { TranslationKey } from "@shared/i18n/translations.keys";
import { useForenseAmendments } from "@forense/presentation/forense-amendments";

// Borradores de planillas enmendadas (de los findings del paquete): generar + marcar presentada/descartada.
export function ForenseAmendments({ month, canAct }: { month: string; canAct: boolean }) {
  const { t } = useI18n();
  const { data, busy, build, act } = useForenseAmendments(month);
  if (data.state === "locked" || data.state === "none") return null;
  const items = data.items ?? [];
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="flex items-center gap-2 font-bold text-foreground"><FileWarning className="h-4 w-4" /> {t("forenseAmdTitle")}</span>
        {canAct && <button type="button" disabled={busy} onClick={() => void build()} className="rounded-full border border-border px-3 py-1 text-xs font-bold text-foreground disabled:opacity-40">{t("forenseAmdBuild")}</button>}
      </div>
      {items.length === 0
        ? <p className="mt-3 text-sm text-muted-foreground">{t("forenseAmdEmpty")}</p>
        : <div className="mt-3 space-y-2">{items.map((it) => (
            <div key={it.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-3">
              <span className="text-sm text-foreground">{it.description}</span>
              {it.amount > 0 && <span className="rounded-full bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-700">{formatCurrency(it.amount)}</span>}
              <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-bold text-muted-foreground">{t(`forenseAmdStatus_${it.status}` as TranslationKey)}</span>
              {canAct && it.status === "draft" && (
                <span className="ml-auto flex gap-2">
                  <button type="button" disabled={busy} onClick={() => act(it.id, "file")} className="rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground disabled:opacity-40">{t("forenseAmdFile")}</button>
                  <button type="button" disabled={busy} onClick={() => act(it.id, "dismiss")} className="rounded-full border border-border px-3 py-1 text-xs font-bold text-foreground disabled:opacity-40">{t("forenseAmdDismiss")}</button>
                </span>
              )}
            </div>
          ))}</div>}
    </div>
  );
}
