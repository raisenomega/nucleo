import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PortfolioItem } from "@shared/directorio/directorio-portfolio";
import { DIR_PORTFOLIO_COPY, type DirPortfolioLang } from "@directorio-public/data/directorio-portfolio.copy";

// DIR-R36 · Carrusel comercial del portafolio (foto/video grande + caption título·fecha+descripción + nav + dots).
const fmtDate = (iso: string, lang: DirPortfolioLang) => {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  return isNaN(d.getTime()) ? "" : d.toLocaleDateString(lang === "es" ? "es-PR" : "en-US", { day: "numeric", month: "short", year: "numeric" });
};

export function PortfolioCarousel({ items, lang }: { items: PortfolioItem[]; lang: DirPortfolioLang }) {
  const c = DIR_PORTFOLIO_COPY[lang];
  const [i, setI] = useState(0);
  const go = (d: number) => setI((n) => (n + d + items.length) % items.length);
  const many = items.length > 1;
  const it = items[i] ?? items[0];
  if (!it) return null;
  return (
    <div>
      <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden rounded-xl bg-black/90">
        {it.mediaType === "video"
          ? <video key={it.id} src={it.mediaUrl} controls playsInline className="max-h-full max-w-full" />
          : <img key={it.id} src={it.mediaUrl} alt={it.title || ""} className="max-h-full max-w-full object-contain" />}
        {many && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label={c.prev} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-2 text-white transition hover:bg-black/75"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" onClick={() => go(1)} aria-label={c.next} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-2 text-white transition hover:bg-black/75"><ChevronRight className="h-5 w-5" /></button>
            <span className="absolute right-3 top-3 rounded-full bg-black/60 px-2 py-0.5 text-xs font-bold text-white">{i + 1}/{items.length}</span>
          </>
        )}
      </div>
      {(it.title || it.takenOn || it.description) && (
        <div className="mt-3">
          <div className="flex items-start justify-between gap-2">
            {it.title && <h3 className="font-display text-lg font-bold text-foreground">{it.title}</h3>}
            {it.takenOn && <span className="shrink-0 pt-1 text-xs text-muted-foreground">{fmtDate(it.takenOn, lang)}</span>}
          </div>
          {it.description && <p className="mt-1 whitespace-pre-line text-sm text-muted-foreground">{it.description}</p>}
        </div>
      )}
      {many && (
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {items.map((m, k) => <button key={m.id} type="button" onClick={() => setI(k)} aria-label={`${k + 1}`} className={`h-2 w-2 rounded-full transition ${k === i ? "bg-primary" : "bg-border"}`} />)}
        </div>
      )}
    </div>
  );
}
