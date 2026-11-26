import { useEffect, useState } from "react";
import { useI18n } from "@shared/i18n";
import { usePublicBrand } from "@landing-public/presentation/usePublicBrand.hook";
import { useDetailSeo } from "@landing-public/presentation/detail/useDetailSeo.hook";
import { resolveLegalPage, type LegalPageContent } from "@landing-public/infrastructure/public-legal-page.resolver";
import { DetailShell } from "@landing-public/presentation/detail/DetailShell";
import { PublicFooter } from "@landing-public/presentation/footer/PublicFooter";
import { LegalArticle } from "@landing-public/presentation/legal/LegalArticle";

// Página pública de un término adicional (/legales/<slug>): markdown editable del tenant, bilingüe.
export function LegalSlugPage({ slug }: { slug: string }) {
  const { t, locale } = useI18n();
  const s = usePublicBrand();
  const [page, setPage] = useState<LegalPageContent | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const host = typeof window !== "undefined" ? window.location.hostname.replace(/^www\./, "") : "";
    if (host) void resolveLegalPage(host, slug).then((p) => { setPage(p); setLoaded(true); });
  }, [slug]);
  const title = page ? (locale === "en" ? page.titleEn || page.titleEs : page.titleEs || page.titleEn) : "";
  useDetailSeo(s.status === "ready" && title ? `${title} | ${s.brand.displayName}` : undefined);
  if (s.status !== "ready" || !loaded) return <div className="min-h-screen bg-background" />;
  const content = page ? (locale === "en" ? page.contentEn || page.contentEs : page.contentEs || page.contentEn) : "";
  return (
    <DetailShell brand={s.brand}>
      {content.trim()
        ? <LegalArticle content={content} />
        : <div className="mx-auto max-w-3xl px-6 py-12 text-[color:hsl(var(--lp-muted))]">{t("lpLegalEmpty")}</div>}
      <PublicFooter brand={s.brand} tagline="" />
    </DetailShell>
  );
}
