import { createFileRoute, Link } from "@tanstack/react-router";
import { Repeat } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { usePortal } from "@shared/portal/portal-context";
import { useCustomerCommerce } from "@shared/portal/useCustomerCommerce.hook";
import { useCustomerSubscriptions } from "@shared/portal/useCustomerSubscriptions.hook";
import { PaymentsPanel } from "@shared/portal/PaymentsPanel";

export const Route = createFileRoute("/portal/_app/payments")({ component: PortalPayments });

function PortalPayments() {
  const { t } = useI18n();
  const { customer } = usePortal();
  const c = useCustomerCommerce(customer.tenantId);
  const { subscriptions } = useCustomerSubscriptions();
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold text-foreground">{t("navPayments")}</h1>
      {subscriptions.length > 0 && (
        <Link to="/portal/subscriptions" className="flex items-center gap-2 rounded-lg border border-border bg-card p-3 text-sm font-semibold text-foreground transition hover:bg-secondary">
          <Repeat className="h-4 w-4 text-primary" />{t("subRecurringNote")}
        </Link>
      )}
      <PaymentsPanel c={c} />
    </div>
  );
}
