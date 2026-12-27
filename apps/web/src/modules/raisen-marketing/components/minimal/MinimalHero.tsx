import { ArrowUpRight, ChevronDown } from "lucide-react";
import type { Lang } from "@raisen-marketing/data/copy";
import type { MarketingHeroRow } from "@raisen-marketing/data/hero.types";

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

// Hero editorial minimal (ADN olsonkundig): claro por defecto. Si marketing_hero trae imagen/video de fondo,
// se vuelve hero full-bleed con overlay negro graduable (media_overlay_opacity) y texto blanco. Video > imagen.
export function MinimalHero({ lang, hero, onDemo }: { lang: Lang; hero: MarketingHeroRow | null; onDemo: () => void }) {
  const es = lang === "es";
  const title = hero ? (es ? hero.titleEs : hero.titleEn) : "";
  const subtitle = hero ? (es ? hero.subtitleEs : hero.subtitleEn) : "";
  const cta = hero ? (es ? hero.ctaLabelEs : hero.ctaLabelEn) : es ? "Solicita demo" : "Request a demo";
  const video = hero?.backgroundVideoUrl || null;
  const image = hero?.backgroundImageUrl || null;
  const hasMedia = Boolean(video || image);
  // media_overlay_opacity se reinterpreta como BRILLO de la foto: 0 oscura · 0.5 natural · 1 clara.
  const brightness = (hero?.mediaOverlayOpacity ?? 0.5) * 2;
  return (
    <section id="top" className={`sticky top-0 flex min-h-[100dvh] flex-col justify-center overflow-hidden px-6 py-24 sm:px-10 ${hasMedia ? "" : "bg-background"}`}>
      {hasMedia && (
        <div className="absolute inset-0 z-0 bg-black">
          {video
            ? <video src={video} autoPlay loop muted playsInline className="h-full w-full object-cover" style={{ filter: `brightness(${brightness})` }} />
            : <img src={image!} alt="" className="h-full w-full object-cover" style={{ filter: `brightness(${brightness})` }} />}
        </div>
      )}
      <div className="relative z-10 mx-auto w-full max-w-7xl" style={hasMedia ? { textShadow: "0 1px 16px rgba(0,0,0,0.5)" } : undefined}>
        <h1 className={`max-w-5xl font-bold ${hasMedia ? "text-white" : "text-foreground"}`} style={{ fontSize: "var(--rm-hero)", lineHeight: 1.02, letterSpacing: "-0.02em" }}>{title}</h1>
        {subtitle && <p className={`mt-8 max-w-2xl text-xl leading-relaxed md:text-2xl ${hasMedia ? "text-white/85" : "text-muted-foreground"}`}>{subtitle}</p>}
        <div className="mt-12 flex flex-wrap items-center gap-6">
          <button type="button" onClick={onDemo} className={`inline-flex items-center gap-2 border-b-2 border-current pb-1 text-lg font-medium transition-opacity hover:opacity-70 ${hasMedia ? "text-white" : "text-foreground"}`}>{cta}<ArrowUpRight size={20} /></button>
          <button type="button" onClick={() => scrollTo("m1")} className={`text-lg transition-colors ${hasMedia ? "text-white/70 hover:text-white" : "text-muted-foreground hover:text-foreground"}`}>{es ? "Ver módulos" : "See modules"}</button>
        </div>
      </div>
      {hero?.showScrollIndicator && (
        <button type="button" onClick={() => scrollTo("m1")} aria-label={es ? "Bajar a módulos" : "Scroll to modules"} className="absolute bottom-8 left-1/2 z-10 -translate-x-1/2 animate-bounce" style={{ color: "var(--rm-gold)" }}><ChevronDown size={30} /></button>
      )}
    </section>
  );
}
