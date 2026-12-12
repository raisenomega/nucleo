import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { usePortal } from "@shared/portal/portal-context";
import { useCustomerCommerce } from "@shared/portal/useCustomerCommerce.hook";
import { PortalTabs } from "@shared/portal/PortalTabs";
import { OrdersPanel } from "@shared/portal/OrdersPanel";
import { InvoicesPanel } from "@shared/portal/InvoicesPanel";
import { PaymentsPanel } from "@shared/portal/PaymentsPanel";

export const Route = createFileRoute("/portal/_app/orders")({ component: PortalOrders });

const TABS: { key: string; label: TranslationKey }[] = [
  { key: "orders", label: "navOrders" },
  { key: "invoices", label: "navInvoices" },
  { key: "payments", label: "navPayments" },
];

// Dominio comercial fusionado: órdenes + facturas + pagos en pestañas (solo capa visual; lógica intacta).
function PortalOrders() {
  const { t } = useI18n();
  const { customer } = usePortal();
  const c = useCustomerCommerce(customer.tenantId);
  const [tab, setTab] = useState<string>("orders");
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold text-foreground">{t("navOrders")}</h1>
      <PortalTabs tabs={TABS} active={tab} onChange={setTab} />
      {tab === "orders" && <OrdersPanel c={c} />}
      {tab === "invoices" && <InvoicesPanel c={c} />}
      {tab === "payments" && <PaymentsPanel c={c} />}
    </div>
  );
}
