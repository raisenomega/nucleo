import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";

// Mensaje honesto de una sola línea + CTA a Planes cuando el add-on NO está activo.
// Sin card ni bullets (no invasivo). El aviso de cumplimiento gratis llega en FF-3.
export function ForenseTeaser() {
  const { t } = useI18n();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-sm text-muted-foreground">{t("forenseLine")}</p>
      <Link to="/planes" className="inline-flex shrink-0 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground">
        {t("forenseCta")}
      </Link>
    </div>
  );
}
