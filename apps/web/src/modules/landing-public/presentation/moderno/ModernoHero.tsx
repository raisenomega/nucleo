import { ArrowRight } from "lucide-react";
import type { TargetAndTransition } from "framer-motion";
import { m } from "@landing-public/motion/motion-loader";
import { useReducedMotion } from "@landing-public/utils/reduced-motion";
import { safeHref } from "@shared/lib/safe-href";
import type { HomeCategory } from "@landing-public/domain/landing-home.types";

const CTA_HREF: Record<string, string> = { quote: "#contact", order: "#contact", contact: "#contact" };

// Hero moderno: fondo de gradiente con blobs animados (patrón "animated gradient" de Magic UI inline-ado),
// titular grande, CTA con brillo y un marquee de categorías. Fondo oscuro siempre → texto blanco.
export function ModernoHero({ hero, displayName, categories }: { hero: Record<string, unknown> | null; displayName: string; categories: HomeCategory[] }) {
  const reduced = useReducedMotion();
  const title = (hero?.hero_title as string) || displayName;
  const subtitle = ((hero?.hero_subtitle as string) ?? "").trim();
  const ctaLabel = ((hero?.hero_cta_label as string) ?? "").trim();
  const ctaType = (hero?.hero_cta_type as string) || "contact";
  const href = ctaType === "custom" ? safeHref((hero?.hero_cta_href as string) ?? "", "#contact") : (CTA_HREF[ctaType] || "#contact");
  const blob = (cls: string, color: string, anim: TargetAndTransition) => (
    <m.div aria-hidden className={`absolute rounded-full blur-3xl ${cls}`} style={{ background: color }} animate={reduced ? undefined : anim} transition={{ duration: 14, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }} />
  );
  return (
    <section className="relative flex min-h-[92dvh] flex-col items-center justify-center overflow-hidden bg-slate-950 px-6 text-center">
      {blob("left-[-10%] top-[-10%] h-[42vw] w-[42vw] opacity-50", "hsl(var(--tenant-primary-hsl))", { x: [0, 60, 0], y: [0, 40, 0] })}
      {blob("right-[-10%] bottom-[-10%] h-[38vw] w-[38vw] opacity-40", "hsl(var(--tenant-accent-hsl))", { x: [0, -50, 0], y: [0, -30, 0] })}
      <div className="relative z-10 max-w-4xl">
        <m.h1 initial={reduced ? false : { opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="bg-gradient-to-b from-white to-white/70 bg-clip-text text-5xl font-extrabold leading-[1.05] tracking-tight text-transparent md:text-7xl">{title}</m.h1>
        {subtitle && <p className="mx-auto mt-6 max-w-2xl text-lg text-white/75 md:text-xl">{subtitle}</p>}
        {ctaLabel && (
          <m.a href={href} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            className="mt-10 inline-flex items-center gap-2 rounded-full px-8 py-4 text-lg font-bold text-white shadow-[var(--shadow-xl)]"
            style={{ background: "linear-gradient(90deg, hsl(var(--tenant-primary-hsl)), hsl(var(--tenant-accent-hsl)))" }}>
            {ctaLabel}<ArrowRight className="h-5 w-5" aria-hidden />
          </m.a>
        )}
      </div>
      {categories.length > 0 && (
        <div className="relative z-10 mt-14 flex max-w-full flex-wrap items-center justify-center gap-2">
          {categories.map((c) => <span key={c.id} className="rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm text-white/80 backdrop-blur-sm">{c.name}</span>)}
        </div>
      )}
    </section>
  );
}
