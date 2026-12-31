import { Trash2, Film } from "lucide-react";
import type { PortfolioItem } from "@shared/directorio/directorio-portfolio";
import { DIR_PORTFOLIO_COPY, type DirPortfolioLang } from "@directorio-public/data/directorio-portfolio.copy";

// DIR-R36 · Grid de los items del portafolio del pro (miniatura + título + borrar). Video = ícono (sin poster).
export function ProPortfolioGrid({ lang, rows, onDelete }: {
  lang: DirPortfolioLang; rows: PortfolioItem[] | null; onDelete: (id: string) => void;
}) {
  const c = DIR_PORTFOLIO_COPY[lang];
  if (rows === null) return <p className="text-sm text-muted-foreground">{c.loading}</p>;
  if (rows.length === 0) return <p className="text-sm text-muted-foreground">{c.empty}</p>;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {rows.map((it) => (
        <div key={it.id} className="relative overflow-hidden rounded-lg border border-border bg-card">
          <div className="aspect-square">
            {it.mediaType === "video"
              ? <div className="flex h-full items-center justify-center bg-black/85"><Film className="h-8 w-8 text-white/80" /></div>
              : <img src={it.mediaUrl} alt={it.title || ""} className="h-full w-full object-cover" />}
          </div>
          <p className="truncate p-2 text-xs font-bold text-foreground">{it.title || "—"}</p>
          <button type="button" onClick={() => onDelete(it.id)} aria-label={c.delete}
            className="absolute right-1.5 top-1.5 rounded-full bg-black/60 p-1.5 text-white transition hover:bg-red-600">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
