import type { CSSProperties } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useI18n } from "@shared/i18n";
import { MotionProvider } from "@landing-public/motion/motion-loader";
import { HeroContainer } from "@landing-public/primitives/HeroContainer";
import { HeroMedia } from "@landing-public/presentation/hero/HeroMedia";
import { HeroFlat } from "@landing-public/presentation/hero/HeroFlat";
import { PublicNav } from "@landing-public/presentation/nav/PublicNav";
import { HomeSections } from "@landing-public/presentation/HomeSections";
import { ContactSection } from "@landing-public/presentation/sections/ContactSection";
import { PublicFooter } from "@landing-public/presentation/footer/PublicFooter";
import { ModernoLanding } from "@landing-public/presentation/moderno/ModernoLanding";
import { MinimalLanding } from "@landing-public/presentation/minimal/MinimalLanding";
import { BoutiqueLanding } from "@landing-public/presentation/boutique/BoutiqueLanding";
import { CorporativoLanding } from "@landing-public/presentation/corporativo/CorporativoLanding";
import { CLASICO_SAMPLE, SAMPLE_BRAND, SAMPLE_NAME } from "@landing/presentation/clasico-sample";
import { CORPORATIVO_SAMPLE } from "@landing/presentation/corporativo-sample";
import { AURORA_SAMPLE } from "@landing/presentation/aurora-sample";
import "@landing-public/styles/landing.css";

// Preview LIBRE del estilo (no apunta a ningún tenant ni demo): monta los componentes públicos reales del
// estilo con datos de muestra. noindex. Colores neutros vía CSS vars HSL del contenedor (sin PublicBrandProvider,
// sin analytics/chat). Se abre en pestaña nueva desde el chip "Preview" de /settings/landing/style.
export const Route = createFileRoute("/landing-preview/$style")({
  component: Page,
  head: () => ({ meta: [{ title: "Vista previa de estilo" }, { name: "robots", content: "noindex,nofollow" }] }),
});

const VARS = { "--tenant-primary-hsl": "243 75% 59%", "--tenant-accent-hsl": "188 94% 43%" } as CSSProperties;
// En la galería (muestra), las tarjetas de "Páginas de servicios" abren el preview de MUESTRA (sin tenant), no /servicios/$slug.
const SAMPLE_HREF = (slug: string) => `/landing-preview/servicio/${slug}`;

function Page() {
  const { t } = useI18n();
  const { style } = Route.useParams();
  if (style === "moderno") return (
    <MotionProvider><div style={VARS}><ModernoLanding home={AURORA_SAMPLE} brand={SAMPLE_BRAND} servicePageHref={SAMPLE_HREF} /></div></MotionProvider>
  );
  if (style === "minimal") return (
    <MotionProvider><div style={VARS}><MinimalLanding home={CLASICO_SAMPLE} brand={SAMPLE_BRAND} /></div></MotionProvider>
  );
  if (style === "boutique") return (
    <MotionProvider><div style={VARS}><BoutiqueLanding home={CLASICO_SAMPLE} brand={SAMPLE_BRAND} /></div></MotionProvider>
  );
  if (style === "corporativo") return (
    <MotionProvider><div style={VARS}><CorporativoLanding home={CORPORATIVO_SAMPLE} brand={SAMPLE_BRAND} /></div></MotionProvider>
  );
  if (style !== "clasico") return <div className="flex min-h-screen items-center justify-center bg-background text-foreground">{t("lpComingSoon")}</div>;
  return (
    <MotionProvider>
      <div className="lp-root lp-style-clasico min-h-screen" style={VARS}>
        <PublicNav displayName={SAMPLE_NAME} logoUrl={null} />
        <HeroContainer mediaSlot={<HeroMedia videoUrl={null} imageUrl={null} />}>
          <HeroFlat hero={CLASICO_SAMPLE.hero} displayName={SAMPLE_NAME} isDemo={false} />
        </HeroContainer>
        <HomeSections home={CLASICO_SAMPLE} style="clasico" servicePageHref={SAMPLE_HREF} />
        <ContactSection contactConfig={null} />
        <PublicFooter brand={SAMPLE_BRAND} tagline="Diseño y bienestar para tu día a día." blogUrl={null} />
      </div>
    </MotionProvider>
  );
}
