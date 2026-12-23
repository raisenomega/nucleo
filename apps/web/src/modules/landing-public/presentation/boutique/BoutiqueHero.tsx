import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";

export type BoutiqueSlide = { url: string | null; name: string };
const PLATE = "linear-gradient(135deg, hsl(var(--lp-surface-elevated)), hsl(var(--tenant-primary-hsl) / 0.14)), hsl(var(--lp-surface))";
const SHADE = "linear-gradient(to top, hsl(0 0% 0% / 0.45), hsl(0 0% 0% / 0) 55%)";

// Hero Boutique (ADN normarchitects): slider de imágenes A SANGRE con flechas prev/next + índice numerado
// (01, 02…) y auto-avance. Imágenes reales del tenant; sin foto → placa OPACA con el nombre del ítem. Sin texto hero.
export function BoutiqueHero({ slides }: { slides: BoutiqueSlide[] }) {
  const items = slides.length ? slides : [{ url: null, name: "" }];
  const [i, setI] = useState(0);
  const n = items.length;
  const go = (d: number) => setI((p) => (p + d + n) % n);
  useEffect(() => {
    if (n < 2) return;
    const id = setInterval(() => setI((p) => (p + 1) % n), 6000);
    return () => clearInterval(id);
  }, [n]);
  const cur = items[i % n] ?? { url: null, name: "" };
  const onImg = !!cur.url;
  const ctrl = onImg ? "text-white/80 hover:text-white" : "text-[color:hsl(var(--lp-muted))] hover:text-[color:hsl(var(--lp-fg))]";
  return (
    <section id="top" className="relative flex min-h-[86vh] items-end overflow-hidden">
      {onImg
        ? <img src={cur.url ?? ""} alt={cur.name} className="absolute inset-0 h-full w-full object-cover" />
        : <div className="absolute inset-0 flex items-center justify-center" style={{ background: PLATE }}><span className="px-6 text-center text-3xl font-bold uppercase tracking-[0.1em] text-[color:hsl(var(--lp-fg))] md:text-5xl">{cur.name}</span></div>}
      {onImg && <div className="absolute inset-0" style={{ background: SHADE }} aria-hidden />}
      {n > 1 && (
        <div className="relative mx-auto flex w-full max-w-7xl items-center gap-6 px-6 pb-12 sm:px-10">
          <button type="button" onClick={() => go(-1)} aria-label="prev" className={`transition-colors ${ctrl}`}><ArrowLeft className="h-6 w-6" aria-hidden /></button>
          <div className="flex flex-wrap gap-3">
            {items.map((_, k) => (
              <button key={k} type="button" onClick={() => setI(k)} aria-label={`slide ${k + 1}`}
                className={`text-xs tabular-nums tracking-widest transition-colors ${k === i ? (onImg ? "text-white" : "text-[color:hsl(var(--lp-fg))]") : (onImg ? "text-white/45 hover:text-white/80" : "text-[color:hsl(var(--lp-muted))] hover:text-[color:hsl(var(--lp-fg))]")}`}>
                {String(k + 1).padStart(2, "0")}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => go(1)} aria-label="next" className={`transition-colors ${ctrl}`}><ArrowRight className="h-6 w-6" aria-hidden /></button>
        </div>
      )}
    </section>
  );
}
