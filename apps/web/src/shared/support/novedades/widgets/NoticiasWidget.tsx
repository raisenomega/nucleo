import { useEffect, useRef, useState } from "react";
import { Newspaper, RefreshCw } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useNoticias } from "@shared/support/novedades/widgets/useNoticias.hook";
import { NovedadesPinButton } from "@shared/support/novedades/NovedadesPinButton";
import { encodeNoticia, type Noticia } from "@shared/support/novedades/widgets/noticias.types";

// Miniatura de otra noticia (otra categoría) para rellenar el espacio bajo el hero. Clic → abre esa nota.
function Thumb({ n, onOpen }: { n: Noticia; onOpen: (k: string) => void }) {
  return (
    <button type="button" onClick={() => onOpen(encodeNoticia(n))} className="relative h-24 overflow-hidden rounded-xl text-left">
      {n.image
        ? <img src={n.image} alt="" referrerPolicy="no-referrer" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        : <div className="absolute inset-0 bg-gradient-to-br from-rose-500 to-indigo-700" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 to-black/10" />
      <p className="absolute inset-x-0 bottom-0 line-clamp-2 p-2 text-[11px] font-semibold leading-tight text-white">{n.title}</p>
    </button>
  );
}

// Portada Noticias: bloque grande = hero con FOTO + TÍTULO (rota solo, pausa on-hover, clic abre esa nota
// dentro de Novedades) + rejilla de miniaturas de OTRAS categorías en el espacio sobrante.
export function NoticiasWidget({ onOpen }: { onOpen?: (key: string) => void }) {
  const { t } = useI18n();
  const { items, loading, error, reload } = useNoticias();
  const [i, setI] = useState(0);
  const hover = useRef(false);
  useEffect(() => {
    if (items.length < 2) return;
    const id = setInterval(() => { if (!hover.current) setI((p) => (p + 1) % items.length); }, 6000);
    return () => clearInterval(id);
  }, [items.length]);
  if (loading) return <div className="col-span-2 h-80 animate-pulse rounded-2xl bg-secondary" />;
  if (error || !items.length) return (
    <div className="col-span-2 flex min-h-48 flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center">
      <p className="mb-3 text-sm text-muted-foreground">{t("nvNewsError")}</p>
      <button type="button" onClick={() => void reload()} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><RefreshCw className="h-4 w-4" />{t("nvReintentar")}</button>
    </div>
  );
  const n = items[i % items.length];
  if (!n) return null;
  const rest = items.filter((x) => x.id !== n.id);
  const byCat = [...new Map(rest.map((x) => [x.category ?? "", x])).values()];
  const seen = new Set(byCat.map((x) => x.id));
  const thumbs = [...byCat, ...rest.filter((x) => !seen.has(x.id))].slice(0, 8);
  return (
    <div className="col-span-2 space-y-3" onMouseEnter={() => { hover.current = true; }} onMouseLeave={() => { hover.current = false; }}>
      <div className="relative overflow-hidden rounded-2xl shadow-lg">
        <NovedadesPinButton pinKey={encodeNoticia(n)} />
        <button type="button" onClick={() => onOpen?.(encodeNoticia(n))} className="relative flex aspect-video w-full flex-col justify-end p-5 text-left text-white">
          {n.image
            ? <img src={n.image} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
            : <div className="absolute inset-0 bg-gradient-to-br from-rose-500 via-fuchsia-600 to-indigo-700" />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
          <span className="relative flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide"><Newspaper className="h-4 w-4" />{t("nvNews")}</span>
          <p className="relative mt-2 line-clamp-2 font-display text-xl font-bold leading-tight">{n.title}</p>
          <span className="relative mt-2 w-fit rounded-full bg-white/25 px-2 py-0.5 text-xs font-semibold backdrop-blur">{n.source}</span>
        </button>
      </div>
      <div className="grid grid-cols-4 gap-2">{thumbs.map((x) => (<Thumb key={x.id} n={x} onOpen={(k) => onOpen?.(k)} />))}</div>
    </div>
  );
}
