import { MonitorPlay } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { safeHref } from "@shared/lib/safe-href";
import { FadeInUp } from "@landing-public/motion/FadeInUp";
import { FloatingButton } from "@landing-public/primitives/FloatingButton";

const CTA_HREF: Record<string, string> = { quote: "#quote", order: "#order", contact: "#contact" };
// Acceso directo al demo del tenant demo. Sin literal de cliente en el núcleo: viene de env (Vercel/.env.local).
// Vacío = el botón "Ver el sistema" no se muestra (degradación grácil).
const DEMO_URL = (import.meta.env.VITE_DEMO_URL ?? "").trim();

// Hero flat: título/subtítulo/CTA reales del config. El título cae a display_name si está vacío; el subtítulo y el
// botón CTA se OCULTAN cuando su campo está vacío (así el owner los controla desde Ajustes del sitio).
// isDemo (solo tenant demo): muestra "Ver el sistema" → entra al ERP demo con las credenciales públicas.
export function HeroFlat({ hero, displayName, isDemo = false }: { hero: Record<string, unknown> | null; displayName: string; isDemo?: boolean }) {
  const { locale } = useI18n();
  const es = locale === "es";
  const title = (hero?.hero_title as string) || displayName;
  const subtitle = ((hero?.hero_subtitle as string) ?? "").trim();
  const ctaLabel = ((hero?.hero_cta_label as string) ?? "").trim();
  const ctaType = (hero?.hero_cta_type as string) || "contact";
  const href = ctaType === "custom" ? safeHref((hero?.hero_cta_href as string) ?? "", "#contact") : (CTA_HREF[ctaType] || "#contact");
  return (
    <FadeInUp className="text-center">
      <h1 style={{ fontSize: "var(--text-hero)" }} className="font-bold leading-tight text-white drop-shadow-lg">{title}</h1>
      {subtitle && <p style={{ fontSize: "var(--text-h2)" }} className="mx-auto mt-4 max-w-2xl text-white/90 drop-shadow">{subtitle}</p>}
      {ctaLabel && <FloatingButton href={href} variant="primary" size="lg" className="mt-8">{ctaLabel}</FloatingButton>}
      {isDemo && DEMO_URL && (
        <div className="mt-6 flex flex-col items-center gap-2">
          <a href={DEMO_URL} target="_blank" rel="noopener noreferrer"
             className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/20">
            <MonitorPlay className="h-5 w-5" />{es ? "Ver el sistema (demo en vivo)" : "See the live system (demo)"}
          </a>
          <span className="text-sm text-white/85 drop-shadow">{es ? "Entra con un clic — sin registro" : "One-click access — no sign-up"}</span>
        </div>
      )}
    </FadeInUp>
  );
}
