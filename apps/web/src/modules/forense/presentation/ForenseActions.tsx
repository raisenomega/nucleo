import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useForenseActions } from "@forense/presentation/forense-actions";
import { ForenseMonthSelect } from "@forense/presentation/ForenseMonthSelect";
import { ForenseActionRow } from "@forense/presentation/ForenseActionRow";
import { ForenseDefense } from "@forense/presentation/ForenseDefense";
import { ForenseAmendments } from "@forense/presentation/ForenseAmendments";
import { ForenseRecovery } from "@forense/presentation/ForenseRecovery";

// FF-10a.2 · Chip "Acciones": recomendaciones ejecutables del mes derivadas del paquete sellado. Gated por
// el candado del paquete. CEO/COO aprueban/rechazan/ejecutan; riesgo o modo agresivo exigen consentimiento CPA.
export function ForenseActions({ active }: { active: boolean }) {
  const { t, locale } = useI18n();
  const loc = locale === "en" ? "en-US" : "es-ES";
  const { months, sel, setSel, data, busy, generate, act } = useForenseActions(loc);
  if (!active || data.state === "locked") {
    return (
      <div className="rounded-2xl border border-border bg-card p-6 text-center">
        <p className="text-sm text-muted-foreground">{t("forenseActLocked")}</p>
        <Link to="/planes" className="mt-3 inline-block rounded-full bg-primary px-4 py-1.5 text-sm font-bold text-primary-foreground">{t("forenseActUnlock")}</Link>
      </div>
    );
  }
  if (data.state === "none") return <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">{t("forenseActNone")}</div>;
  const items = data.items ?? [];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {months.length > 0 && <ForenseMonthSelect value={sel} options={months} onChange={setSel} />}
        {data.can_act && <button type="button" disabled={busy} onClick={() => void generate()} className="rounded-full border border-border px-3 py-1.5 text-xs font-bold text-foreground disabled:opacity-40">{t("forenseActGenerate")}</button>}
      </div>
      <p className="text-xs text-muted-foreground">{t("forenseActDisclaimer")}</p>
      {items.length === 0
        ? <div className="rounded-2xl border border-border bg-card p-6 text-sm text-muted-foreground">{t("forenseActEmpty")}</div>
        : items.map((it) => (<ForenseActionRow key={it.id} it={it} mode={data.mode ?? "off"} canAct={!!data.can_act} busy={busy} onAct={act} />))}
      <ForenseDefense month={sel} canAct={!!data.can_act} />
      <ForenseAmendments month={sel} canAct={!!data.can_act} />
      <ForenseRecovery />
    </div>
  );
}
