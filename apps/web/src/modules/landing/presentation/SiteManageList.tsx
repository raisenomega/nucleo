import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import type { SiteCfgKey } from "@landing/presentation/SiteConfigSectionModal";

// Lanzadores de "Gestión del sitio": filas SOLO-Gestionar (sin toggle ni orden) que abren pantallas que YA existen,
// sin salir del estilo. Van DENTRO del mismo <ul> de secciones (footerRows) → una sola lista; el divide-y pinta el
// divisor. R-A12: la config del sitio es una FILA por sección (SEO/Meta, Contacto, Redes, Títulos, Catálogo), no un
// bundle "Ajustes del sitio" (sin hero: se edita por estilo). Más Métodos de pago/Cupones/Ofertas/Legal.
export type SiteKey = SiteCfgKey | "payments" | "coupons" | "offers" | "legal" | "forms";

const ENTRIES: { key: SiteKey; label: TranslationKey }[] = [
  { key: "meta", label: "metaSeo" },
  { key: "contact", label: "contactSection" },
  { key: "social", label: "socialSection" },
  { key: "sectionTitles", label: "sectionTitlesSection" },
  { key: "catalog", label: "catalogPageSection" },
  { key: "payments", label: "landingPaymentMethods" },
  { key: "coupons", label: "landingCoupons" },
  { key: "offers", label: "landingOffers" },
  { key: "legal", label: "landingLegal" },
  { key: "forms", label: "landingOrderForms" },
];

export function SiteManageList({ onManage }: { onManage: (key: SiteKey) => void }) {
  const { t } = useI18n();
  return (
    <>
      <li className="px-2 pb-1 pt-3 text-xs font-bold uppercase tracking-wide text-muted-foreground">{t("swSiteGroup")}</li>
      {ENTRIES.map((e) => (
        <li key={e.key} className="flex items-center justify-between gap-2 p-2">
          <span className="text-sm font-medium text-foreground">{t(e.label)}</span>
          <button type="button" onClick={() => onManage(e.key)}
            className="rounded-md border border-border px-2 py-1 text-xs font-bold text-muted-foreground transition hover:text-foreground">{t("swManage")}</button>
        </li>
      ))}
    </>
  );
}
