import { useState } from "react";
import { Repeat, CalendarClock, History } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { parseFreq, freqLabel } from "@landing/presentation/frequency.util";
import { subBadge } from "@shared/portal/subscription-status";
import { SubscriptionPayments } from "@shared/portal/SubscriptionPayments";
import type { CustomerSubscription } from "@shared/portal/subscription.types";

// Card de suscripción: ítem + frecuencia + estado honesto + monto + próximo cobro + pagados/compromiso + historial.
export function SubscriptionCard({ sub }: { sub: CustomerSubscription }) {
  const { t, locale } = useI18n();
  const [history, setHistory] = useState(false);
  const b = subBadge(sub.status, sub.cancelAtPeriodEnd);
  const f = parseFreq(sub.frequency);
  const date = (sub.currentPeriodEnd ?? "").slice(0, 10);
  const commit = sub.commitmentCycles;
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-bold text-foreground"><Repeat className="h-4 w-4 text-primary" />{sub.itemName || t("navSubscriptions")}</span>
        <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${b.cls}`}>{b.labelKey ? t(b.labelKey) : sub.status}</span>
      </div>
      <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>{freqLabel(f.count, f.unit, locale === "en")}</span>
        <span className="font-semibold text-foreground">{formatCurrency(sub.amount)}</span>
      </div>
      {sub.status !== "canceled" && date && (
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-muted-foreground">
          <CalendarClock className="h-3 w-3" />{sub.cancelAtPeriodEnd ? t("subEndsOn") : t("subNextCharge")}: {date}
        </p>
      )}
      <p className="mt-1 text-sm text-foreground">
        {commit != null
          ? `${t("subPaid")} ${sub.cyclesPaid} ${t("subOf")} ${commit}${sub.cyclesPaid < commit ? ` · ${commit - sub.cyclesPaid} ${t("subRemaining")}` : ""}`
          : `${t("subRecurring")} · ${sub.cyclesPaid} ${t("subChargesDone")}`}
      </p>
      <button type="button" onClick={() => setHistory(true)}
        className="mt-2 inline-flex items-center gap-1 rounded-lg border border-border bg-transparent px-2.5 py-1 text-xs font-semibold text-foreground transition hover:bg-secondary">
        <History className="h-3.5 w-3.5" />{t("subHistory")}
      </button>
      {history && <SubscriptionPayments subId={sub.id} onClose={() => setHistory(false)} />}
    </div>
  );
}
