import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@shared/i18n";

const PLATE = "linear-gradient(135deg, hsl(var(--lp-surface-elevated)), hsl(var(--tenant-primary-hsl) / 0.14)), hsl(var(--lp-surface))";
const SHADE = "linear-gradient(to bottom, hsl(0 0% 0% / 0.35), hsl(0 0% 0% / 0.1) 40%, hsl(0 0% 0% / 0.55))";

// Hero Corporativo (ADN Ritz-Carlton): carrusel de imágenes a sangre con titular serif superpuesto + tagline +
// flechas prev/next + cue de scroll. Sin foto → placa opaca. Imágenes reales del tenant (hero + ítems).
export function CorporativoHero({ images, title, subtitle }: { images: string[]; title: string; subtitle: string }) {
  const { t } = useI18n();
  const items = images.length ? images : [""];
  const [i, setI] = useState(0);
  const n = items.length;
  const go = (d: number) => setI((p) => (p + d + n) % n);
  useEffect(() => {
    if (n < 2) return;
    const id = setInterval(() => setI((p) => (p + 1) % n), 7000);
    return () => clearInterval(id);
  }, [n]);
  const cur = items[i % n] ?? "";
  return (
    <section id="top" className="relative flex min-h-[92vh] items-center justify-center overflow-hidden">
      {cur ? <img src={cur} alt={title} className="absolute inset-0 h-full w-full object-cover" /> : <div className="absolute inset-0" style={{ background: PLATE }} aria-hidden />}
      <div className="absolute inset-0" style={{ background: cur ? SHADE : "transparent" }} aria-hidden />
      <div className="relative mx-auto max-w-4xl px-6 text-center">
        <p className={`text-xs uppercase tracking-[0.3em] ${cur ? "text-white/80" : "text-[color:hsl(var(--lp-muted))]"}`}>{t("lpCorpTagline")}</p>
        <h1 className={`mt-6 font-serif text-4xl leading-tight tracking-wide md:text-6xl ${cur ? "text-white" : "text-[color:hsl(var(--lp-fg))]"}`}>{title}</h1>
        {subtitle && <p className={`mx-auto mt-6 max-w-xl text-lg ${cur ? "text-white/85" : "text-[color:hsl(var(--lp-muted))]"}`}>{subtitle}</p>}
        <a href="#galeria" className={`mt-8 inline-block text-xs uppercase tracking-[0.25em] underline-offset-8 transition hover:underline ${cur ? "text-white" : "text-[color:hsl(var(--lp-fg))]"}`}>{t("lpViewGallery")}</a>
      </div>
      {n > 1 && (
        <div className="absolute inset-x-0 bottom-8 flex items-center justify-center gap-8">
          <button type="button" onClick={() => go(-1)} aria-label="prev" className={cur ? "text-white/80 hover:text-white" : "text-[color:hsl(var(--lp-muted))]"}><ChevronLeft className="h-7 w-7" aria-hidden /></button>
          <span className={`text-xs tabular-nums tracking-widest ${cur ? "text-white/90" : "text-[color:hsl(var(--lp-fg))]"}`}>{String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}</span>
          <button type="button" onClick={() => go(1)} aria-label="next" className={cur ? "text-white/80 hover:text-white" : "text-[color:hsl(var(--lp-muted))]"}><ChevronRight className="h-7 w-7" aria-hidden /></button>
        </div>
      )}
    </section>
  );
}
