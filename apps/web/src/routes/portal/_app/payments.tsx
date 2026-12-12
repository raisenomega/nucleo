import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { usePortal } from "@shared/portal/portal-context";
import { useCustomerCommerce } from "@shared/portal/useCustomerCommerce.hook";
import { PaymentsPanel } from "@shared/portal/PaymentsPanel";

export const Route = createFileRoute("/portal/_app/payments")({ component: PortalPayments });

function PortalPayments() {
  const { t } = useI18n();
  const { customer } = usePortal();
  const c = useCustomerCommerce(customer.tenantId);
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold text-foreground">{t("navPayments")}</h1>
      <PaymentsPanel c={c} />
    </div>
  );
}
