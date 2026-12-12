import { useEffect, useState } from "react";
import { History } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import { CenteredModal } from "@shared/components/CenteredModal";
import { subPayBadge } from "@shared/portal/subscription-status";
import { listSubscriptionPayments } from "@shared/portal/subscription.repository";
import type { SubscriptionPayment } from "@shared/portal/subscription.types";

// Historial de cobros recurrentes de una suscripción (stripe_payments, solo lectura). Estado honesto por cobro.
export function SubscriptionPayments({ subId, onClose }: { subId: string; onClose: () => void }) {
  const { t } = useI18n();
  const [rows, setRows] = useState<SubscriptionPayment[]>([]);
  useEffect(() => {
    let on = true;
    void listSubscriptionPayments(subId).then((r) => { if (on) setRows(r); });
    return () => { on = false; };
  }, [subId]);
  return (
    <CenteredModal title={t("subHistory")} icon={<History className="h-4 w-4" />} onClose={onClose} closeLabel={t("svcClose")}>
      {rows.length === 0 && <p className="text-sm text-muted-foreground">{t("subNoPayments")}</p>}
      <div className="space-y-2">
        {rows.map((p) => {
          const b = subPayBadge(p.status);
          return (
            <div key={p.id} className="flex items-center justify-between gap-2 border-b border-border py-2 text-sm">
              <span className="text-muted-foreground">{p.createdAt.slice(0, 10)}{p.method && ` · ${p.method}`}</span>
              <span className="flex items-center gap-2">
                <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${b.cls}`}>{b.labelKey ? t(b.labelKey) : p.status}</span>
                <span className="font-semibold text-foreground">{formatCurrency(p.amount)}</span>
              </span>
            </div>
          );
        })}
      </div>
    </CenteredModal>
  );
}
