import { useState } from "react";
import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Plus, ShoppingCart } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { SmartSearch } from "@shared/components/SmartSearch";
import { useModuleAccess } from "@shared/hooks/useModuleAccess";
import { InvoicesTab } from "@billing/presentation/InvoicesTab";
import { PlansTab } from "@billing/presentation/PlansTab";
import { SubscriptionsTab } from "@billing/presentation/SubscriptionsTab";
import { ArAgingPanel } from "@shared/customers/ArAgingPanel";

export const Route = createFileRoute("/_authenticated/billing")({
  component: BillingPage,
  validateSearch: (s: Record<string, unknown>): { invoice?: string } => ({ invoice: typeof s.invoice === "string" ? s.invoice : undefined }),
});

type Tab = "invoices" | "receivables" | "plans" | "subscriptions" | "orders";

function BillingPage() {
  const { t } = useI18n(); const { can } = useModuleAccess();
  const { invoice } = Route.useSearch();
  const [tab, setTab] = useState<Tab>("invoices");
  const [q, setQ] = useState(""); const [creating, setCreating] = useState(false);
  if (!can("billing", "view")) return <Navigate to="/dashboard" />;
  const tabs: { k: Tab; label: string }[] = [
    { k: "invoices", label: t("invoice") }, { k: "receivables", label: "Cartera" }, { k: "plans", label: t("recurringPlans") }, { k: "subscriptions", label: t("subsTab") }, { k: "orders", label: t("orders") }];
  return (
    <div className="space-y-6 p-4 md:p-8">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-display text-xl font-bold text-foreground md:text-3xl">{t("billing")}</h1>
          {tab === "invoices" && (
            <div className="flex flex-1 items-center justify-end gap-2">
              <SmartSearch value={q} onChange={setQ} placeholder={t("searchClient")} className="w-full max-w-xs" />
              {can("billing", "create") && <button type="button" onClick={() => setCreating((v) => !v)}
                className="flex shrink-0 items-center gap-2 rounded-lg bg-primary text-primary-foreground px-3 py-2 text-sm font-bold"><Plus className="h-4 w-4" /> {t("newInvoice")}</button>}
            </div>)}
        </div>
        <p className="text-xs text-muted-foreground">{t("billingSubtitle")}</p>
      </div>
      <div className="flex flex-wrap gap-2">{tabs.map((x) => (
        <button key={x.k} type="button" onClick={() => setTab(x.k)}
          className={`rounded-lg px-3 py-1.5 text-sm font-bold ${tab === x.k ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>{x.label}</button>))}</div>
      {tab === "invoices" && <InvoicesTab initialInvoiceId={invoice} query={q} creating={creating} onCloseCreate={() => setCreating(false)} />}
      {tab === "receivables" && <ArAgingPanel />}
      {tab === "plans" && <PlansTab />}
      {tab === "subscriptions" && <SubscriptionsTab />}
      {tab === "orders" && (
        <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center">
          <ShoppingCart className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-3 text-sm font-bold text-foreground">{t("ordersSetupTitle")}</p>
          <p className="mt-1 text-xs text-muted-foreground">{t("ordersSetupHint")}</p>
        </div>)}
    </div>
  );
}
