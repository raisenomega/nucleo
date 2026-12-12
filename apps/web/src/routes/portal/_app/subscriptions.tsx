import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { useCustomerSubscriptions } from "@shared/portal/useCustomerSubscriptions.hook";
import { SubscriptionCard } from "@shared/portal/SubscriptionCard";

export const Route = createFileRoute("/portal/_app/subscriptions")({ component: PortalSubscriptions });

// Suscripciones Stripe del cliente (solo lectura; su hogar en el portal).
function PortalSubscriptions() {
  const { t } = useI18n();
  const { subscriptions, refresh } = useCustomerSubscriptions();
  return (
    <div className="space-y-3">
      <h1 className="font-display text-2xl font-bold text-foreground">{t("navSubscriptions")}</h1>
      <p className="text-xs text-muted-foreground">{t("subIntro")}</p>
      {subscriptions.length === 0 && <p className="text-sm text-muted-foreground">{t("subNone")}</p>}
      {subscriptions.map((sv) => <SubscriptionCard key={sv.id} sub={sv} onChanged={refresh} />)}
    </div>
  );
}
