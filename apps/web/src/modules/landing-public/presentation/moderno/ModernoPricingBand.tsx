import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { FadeInUp } from "@landing-public/motion/FadeInUp";

// Barra CTA tras "Productos destacados" del Moderno: franja FULL-WIDTH (de extremo a extremo), lleva a la
// página pública propia /productos (todos los productos del tenant; NO a "/planes" = planes de la plataforma).
export function ModernoPricingBand() {
  const { t } = useI18n();
  return (
    <FadeInUp>
      <section className="border-y border-[color:var(--glass-border)] bg-[color:hsl(var(--lp-surface-elevated))]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 sm:flex-row">
          <span className="text-center text-lg font-bold text-[color:hsl(var(--lp-fg))] sm:text-left md:text-xl">{t("lpProductsBandTitle")}</span>
          <Link to="/productos" className="inline-flex shrink-0 items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-[var(--shadow-sm)]" style={{ background: "hsl(var(--tenant-primary-hsl))" }}>
            {t("lpViewAllProducts")}<ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </section>
    </FadeInUp>
  );
}
