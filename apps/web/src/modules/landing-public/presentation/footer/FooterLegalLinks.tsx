import { Link } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import type { PublicBrand } from "@landing-public/domain/public-brand.types";

// Enlaces legales del footer, COMPARTIDOS por los 5 estilos (duro en raíz): políticas activas del tenant
// (términos/privacidad/datos/reembolso) + legales a medida + privacidad de la plataforma. Cada estilo pasa su
// propia clase de link (`linkClass`) para respetar su estética; el set y las condiciones son únicos aquí.
export function FooterLegalLinks({ brand, linkClass = "" }: { brand: PublicBrand; linkClass?: string }) {
  const { t, locale } = useI18n();
  const title = (x: { titleEs: string; titleEn: string }) => (locale === "en" ? x.titleEn || x.titleEs : x.titleEs || x.titleEn);
  return (
    <>
      {brand.legal.terms && <Link to="/terms" className={linkClass}>{t("lpFooterTerms")}</Link>}
      {brand.legal.privacy && <Link to="/privacy" className={linkClass}>{t("lpFooterPrivacy")}</Link>}
      {brand.legal.data && <Link to="/data-policy" className={linkClass}>{t("lpFooterData")}</Link>}
      {brand.legal.refund && <Link to="/refund" className={linkClass}>{t("lpFooterRefund")}</Link>}
      {brand.legalExtra.map((x) => (
        <Link key={x.slug} to="/legales/$slug" params={{ slug: x.slug }} className={linkClass}>{title(x)}</Link>
      ))}
      <Link to="/legal/$slug" params={{ slug: "privacidad" }} className={linkClass}>{t("lpFooterPlatformPrivacy")}</Link>
    </>
  );
}
