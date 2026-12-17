import { DollarSign, Building2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { PlatformStripeConfigPanel } from "@admin/presentation/PlatformStripeConfigPanel";

// "Mis Ingresos" (R5.1a) — cockpit de ingresos de plataforma. En esta rebanada: el conector
// de cobro. El detalle por tenant (ciclos/MRR/plan/add-ons) llega cuando Stripe cobre de verdad.
export function PlatformIncomePage() {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <header className="space-y-1">
        <h1 className="flex items-center gap-2 font-display text-2xl font-bold text-foreground"><DollarSign className="h-6 w-6 text-accent" />{t("saIngresos")}</h1>
        <p className="text-sm text-muted-foreground">{t("platformIncomeSubtitle")}</p>
      </header>

      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-foreground">{t("platformStripeConnector")}</h2>
        <PlatformStripeConfigPanel />
      </section>

      <section className="rounded-xl border border-dashed border-border bg-card/50 p-6 text-center">
        <Building2 className="mx-auto h-8 w-8 text-muted-foreground" />
        <p className="mt-2 text-sm font-bold text-foreground">{t("platformIncomeTenantsSoon")}</p>
        <p className="text-sm text-muted-foreground">{t("platformIncomeTenantsSoonHint")}</p>
      </section>
    </div>
  );
}
