import { useI18n } from "@shared/i18n";
import { formatCurrency } from "@shared/lib/format";
import type { useCustomerCommerce } from "@shared/portal/useCustomerCommerce.hook";

// Panel de pagos: historial derivado de órdenes pagadas (métodos guardados diferidos a Stripe/P5).
export function PaymentsPanel({ c }: { c: ReturnType<typeof useCustomerCommerce> }) {
  const { t } = useI18n();
  const paid = c.orders.filter((o) => o.paidAt);
  return (
    <div className="space-y-3">
      <p className="text-sm font-bold uppercase text-muted-foreground">{t("pPaymentHistory")}</p>
      {paid.length === 0 && <p className="text-sm text-muted-foreground">{t("pNoPayments")}</p>}
      {paid.map((o) => (
        <div key={o.id} className="flex items-center justify-between rounded-lg border border-border bg-card p-3 text-sm">
          <span>{o.paidAt?.slice(0, 10)} · {o.orderNumber || "—"}{o.paymentMethodKey && ` · ${o.paymentMethodKey}`}</span>
          <span className="font-semibold text-foreground">{formatCurrency(o.total)}</span>
        </div>
      ))}
    </div>
  );
}
