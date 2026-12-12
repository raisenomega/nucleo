import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { usePortal } from "@shared/portal/portal-context";
import { useCustomerCommerce } from "@shared/portal/useCustomerCommerce.hook";
import { InvoicesPanel } from "@shared/portal/InvoicesPanel";

export const Route = createFileRoute("/portal/_app/invoices")({ component: PortalInvoices });

function PortalInvoices() {
  const { t } = useI18n();
  const { customer } = usePortal();
  const c = useCustomerCommerce(customer.tenantId);
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold text-foreground">{t("navInvoices")}</h1>
      <InvoicesPanel c={c} />
    </div>
  );
}
