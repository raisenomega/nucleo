import type { RefObject } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@raisen-marketing/data/copy";
import type { MarketingFeatureRow } from "@raisen-marketing/data/feature.types";

const T = "1.05s cubic-bezier(.16,.84,.26,1)";
const st = (on: boolean, x: number, delay: number) => ({ transform: on ? "none" : `translateX(${x}px)`, opacity: on ? 1 : 0, transition: `transform ${T}, opacity ${T}`, transitionDelay: `${delay}s` });

// Render de los modos aprobados. Modo 1: título izq · media+texto der (entran de derecha a izquierda,
// staggered). Modo 2: media a pantalla completa que entra desde el borde derecho + título/texto en la
// esquina inferior-izquierda. anchorRef+inView vienen de useRevealRepeat (re-anima en cada entrada).
export function MinimalModuleReveal({ row, lang, nextHref, mode, anchorRef, inView }: {
  row: MarketingFeatureRow; lang: Lang; nextHref: string; mode: "mode1" | "mode2"; anchorRef: RefObject<HTMLElement | null>; inView: boolean;
}) {
  const es = lang === "es";
  const title = es ? row.titleEs : row.titleEn;
  const sub = es ? row.descEs : row.descEn;
  const long = (es ? row.longDescEs : row.longDescEn) || sub;
  const num = String(row.displayOrder);
  const elevated = row.displayOrder % 2 === 0;
  const media = row.mediaType === "video"
    ? <video src={row.mediaUrl ?? ""} muted loop autoPlay playsInline className="h-full w-full object-cover" />
    : <img src={row.mediaUrl ?? ""} alt={title} className="h-full w-full object-cover" />;
  const More = (
    <a href={nextHref} className="rm-hover-gold mt-7 inline-flex items-center gap-2 font-semibold" style={{ color: "var(--rm-gold)" }}>
      {es ? "Conocer más" : "Learn more"}<ArrowUpRight className="h-5 w-5" />
    </a>
  );
  if (mode === "mode1") return (
    <section ref={anchorRef} id={`m${row.displayOrder}`} className={`sticky top-0 grid min-h-[100dvh] grid-cols-1 items-center gap-10 border-t border-border px-6 py-24 md:grid-cols-2 md:px-10 ${elevated ? "bg-card" : "bg-background"}`}>
      <div style={st(inView, -42, 0)}>
        <p className="text-sm uppercase tracking-[0.15em] text-muted-foreground" style={{ fontVariantNumeric: "tabular-nums" }}>{num}</p>
        <h3 className="mt-3 text-4xl font-bold tracking-tight text-foreground md:text-6xl">{title}</h3>
        {row.comingSoon && <span className="mt-4 inline-block rounded-full border border-current px-2 py-0.5 text-xs uppercase tracking-wider text-muted-foreground">{es ? "En construcción" : "Under construction"}</span>}
      </div>
      <div>
        <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-muted" style={st(inView, 72, 0)}>{media}</div>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground" style={st(inView, 46, 0.12)}>{long}</p>
        {More}
      </div>
    </section>
  );
  return (
    <section ref={anchorRef} id={`m${row.displayOrder}`} className="sticky top-0 relative min-h-[100dvh] overflow-hidden border-t border-border bg-black">
      <div className="absolute inset-0" style={{ transform: inView ? "none" : "translateX(100%)", transition: `transform ${T}` }}>{media}</div>
      <div className="absolute inset-0" style={{ opacity: inView ? 1 : 0, transition: `opacity ${T}`, background: "linear-gradient(to top, rgba(0,0,0,.72) 0%, rgba(0,0,0,.32) 28%, transparent 60%)" }} />
      <div className="absolute bottom-0 left-0 max-w-3xl px-6 pb-16 md:px-10" style={{ transform: inView ? "none" : "translateY(46px)", opacity: inView ? 1 : 0, transition: `transform ${T}, opacity ${T}` }}>
        <p className="text-sm uppercase tracking-[0.15em]" style={{ color: "var(--rm-gold)" }}>{num}</p>
        <h3 className="mt-3 text-5xl font-bold tracking-tight text-white md:text-7xl" style={{ textShadow: "0 2px 30px rgba(0,0,0,.5)" }}>{title}</h3>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/90" style={{ textShadow: "0 1px 16px rgba(0,0,0,.6)" }}>{long}</p>
        {More}
      </div>
    </section>
  );
}
