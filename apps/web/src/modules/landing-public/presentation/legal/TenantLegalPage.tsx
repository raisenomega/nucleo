import type { ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useI18n } from "@shared/i18n";
import type { TranslationKey } from "@shared/i18n";
import { usePublicBrand } from "@landing-public/presentation/usePublicBrand.hook";
import { useDetailSeo } from "@landing-public/presentation/detail/useDetailSeo.hook";
import { useTenantLegal } from "@landing-public/presentation/legal/useTenantLegal.hook";
import { DetailShell } from "@landing-public/presentation/detail/DetailShell";
import { PublicFooter } from "@landing-public/presentation/footer/PublicFooter";
import { LegalLayout } from "@landing-public/presentation/legal/LegalLayout";
import type { LegalKey } from "@landing/domain/legal.types";

const PROSE = "space-y-4 text-sm leading-relaxed text-[color:hsl(var(--lp-muted))] [&_h1]:mt-0 [&_h1]:font-display [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-[color:hsl(var(--lp-fg))] [&_h2]:mt-8 [&_h2]:text-lg [&_h2]:font-bold [&_h2]:text-[color:hsl(var(--lp-fg))] [&_a]:text-primary [&_a]:underline [&_strong]:text-[color:hsl(var(--lp-fg))] [&_ul]:list-disc [&_ul]:pl-6 [&_li]:mt-1 [&_blockquote]:border-l-2 [&_blockquote]:border-[color:var(--glass-border)] [&_blockquote]:pl-4";

// Página legal del tenant: renderiza el markdown editable (ES/EN según idioma). Vacío → fallback (si hay) o aviso.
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
      <article className="mx-auto max-w-3xl px-6 py-12"><div className={PROSE}><ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown></div></article>
      <PublicFooter brand={s.brand} tagline="" />
    </DetailShell>
  );
}
