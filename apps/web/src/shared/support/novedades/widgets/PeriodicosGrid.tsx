import { Newspaper } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useCountry } from "@shared/support/novedades/widgets/useCountry.hook";
import { periodicosFor, type Periodico } from "@shared/support/novedades/widgets/periodicos";
import { useNoticias } from "@shared/support/novedades/widgets/useNoticias.hook";
import { NovedadesPinButton } from "@shared/support/novedades/NovedadesPinButton";
import { encodeNoticia } from "@shared/support/novedades/widgets/noticias.types";

// Cuadro de un periódico local: portada en vivo (foto de su última noticia) + nombre + pin. Clic → su carrusel.
function PaperTile({ paper, onOpen }: { paper: Periodico; onOpen: (k: string) => void }) {
  const { items } = useNoticias(paper.id);
  const n = items[0];
  return (
    <div className="relative h-24 overflow-hidden rounded-xl">
      {n && <NovedadesPinButton pinKey={encodeNoticia(n)} />}
      <button type="button" onClick={() => onOpen(`paper:${paper.id}`)} className="block h-full w-full text-left">
        {n?.image
          ? <img src={n.image} alt="" referrerPolicy="no-referrer" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          : <div className="absolute inset-0 bg-gradient-to-br from-slate-600 to-slate-800" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-black/20" />
        <span className="absolute inset-x-0 bottom-0 flex items-center gap-1 p-2 text-xs font-bold text-white"><Newspaper className="h-3 w-3 shrink-0" />{paper.name}</span>
      </button>
    </div>
  );
}

// Prensa local: los 4 principales periódicos del país del tenant (PR por defecto), en vivo.
export function PeriodicosGrid({ onPick }: { onPick: (key: string) => void }) {
  const { t } = useI18n();
  const papers = periodicosFor(useCountry());
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-muted-foreground"><Newspaper className="h-3.5 w-3.5" />{t("nvLocalPress")}</p>
      <div className="grid grid-cols-2 gap-2">{papers.map((p) => (<PaperTile key={p.id} paper={p} onOpen={onPick} />))}</div>
    </div>
  );
}
