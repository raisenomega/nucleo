import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";

// Barra CTA horizontal (fina) tras "Productos destacados" del Moderno: lleva a la página pública /planes.
export function ModernoPricingBand() {
  const { t } = useI18n();
  return (
    <FadeInUp className="px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 rounded-2xl border border-[color:var(--glass-border)] bg-[color:hsl(var(--lp-surface-elevated))] px-6 py-5 shadow-[var(--shadow-md)] sm:flex-row">
        <span className="text-center text-lg font-bold text-[color:hsl(var(--lp-fg))] sm:text-left">{t("lpPlansBandTitle")}</span>
        <Link to="/planes" className="inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-[var(--shadow-sm)]" style={{ background: "hsl(var(--tenant-primary-hsl))" }}>
          {t("lpViewPlans")}<ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
    </FadeInUp>
  );
}
