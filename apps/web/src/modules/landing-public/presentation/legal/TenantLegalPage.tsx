import type { ReactNode } from "react";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { usePublicBrand } from "@landing-public/presentation/usePublicBrand.hook";
import { useDetailSeo } from "@landing-public/presentation/detail/useDetailSeo.hook";
import { useTenantLegal } from "@landing-public/presentation/legal/useTenantLegal.hook";
import { DetailShell } from "@landing-public/presentation/detail/DetailShell";
import { PublicFooter } from "@landing-public/presentation/footer/PublicFooter";
import { LegalLayout } from "@landing-public/presentation/legal/LegalLayout";
import { LegalArticle } from "@landing-public/presentation/legal/LegalArticle";
import type { LegalKey } from "@landing/domain/legal.types";

// Página legal del tenant (una de las 4 fijas): markdown editable (ES/EN según idioma). Vacío → fallback o aviso.
export function TenantLegalPage({ policy, titleKey, fallback }: { policy: LegalKey; titleKey: TranslationKey; fallback?: ReactNode }) {
  const { t, locale } = useI18n();
  const s = usePublicBrand();
  const legal = useTenantLegal();
  useDetailSeo(s.status === "ready" ? `${t(titleKey)} | ${s.brand.displayName}` : undefined);
  if (s.status !== "ready") return <div className="min-h-screen bg-background" />;
  const pick = (suf: "Es" | "En") => (legal ? ((legal as unknown as Record<string, string>)[`${policy}${suf}`] ?? "") : "");
  const content = locale === "en" ? pick("En") || pick("Es") : pick("Es") || pick("En");
  if (!content.trim()) return fallback ? <>{fallback}</> : <LegalLayout brand={s.brand} title={t(titleKey)}><p>{t("lpLegalEmpty")}</p></LegalLayout>;
  return (
    <DetailShell brand={s.brand}>
      <LegalArticle content={content} />
      <PublicFooter brand={s.brand} tagline="" />
    </DetailShell>
  );
}
