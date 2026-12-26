import { useI18n } from "@shared/i18n";
import type { LandingHome } from "@landing-public/domain/landing-home.types";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const PLATE = "linear-gradient(135deg, hsl(var(--lp-surface-elevated)), hsl(var(--tenant-primary-hsl) / 0.14)), hsl(var(--lp-surface))";

// "Quiénes somos" Boutique: dos columnas (texto + foto cuadrada/4:3), contenido REAL del tenant con pick ES/EN en
// el front (about_title/_en, about_text/_en) y fallback i18n. Sin foto → placa opaca con tinte de marca.
export function BoutiqueAbout({ home }: { home: LandingHome | null }) {
  const { t, locale } = useI18n();
  const h = home?.hero;
  const pick = (es: unknown, en: unknown) => (locale === "en" ? str(en) || str(es) : str(es));
  const rawT = pick(h?.about_title, h?.about_title_en); const rawB = pick(h?.about_text, h?.about_text_en);
  if (!rawT && !rawB) return null; // sin "Quiénes somos" real → no publicar copy de ejemplo (INFO-4)
  const title = rawT || t("lpAboutTitle");
  const body = rawB || t("lpAboutBody");
  const img = str(h?.about_image_url);
  return (
    <section id="nosotros" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-24 sm:px-10">
      <div className="grid gap-12 md:grid-cols-2 md:items-center">
        <div>
          <span className="text-xs uppercase tracking-[0.25em] text-[color:hsl(var(--tenant-primary-hsl))]">{t("lpAboutNav")}</span>
          <h2 className="mt-5 text-3xl font-bold tracking-tight text-[color:hsl(var(--lp-fg))] md:text-5xl">{title}</h2>
          <p className="mt-6 max-w-xl whitespace-pre-line text-lg leading-relaxed text-[color:hsl(var(--lp-muted))]">{body}</p>
        </div>
        <div className="aspect-[4/3] overflow-hidden" style={img ? undefined : { background: PLATE }}>
          {img && <img src={img} alt={title} className="h-full w-full object-cover" />}
        </div>
      </div>
    </section>
  );
}
