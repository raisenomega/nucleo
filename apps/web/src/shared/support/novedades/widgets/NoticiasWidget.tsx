import { useEffect, useRef, useState } from "react";
import { Newspaper, RefreshCw } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useNoticias } from "@shared/support/novedades/widgets/useNoticias.hook";
import { NovedadesPinButton } from "@shared/support/novedades/NovedadesPinButton";
import { encodeNoticia } from "@shared/support/novedades/widgets/noticias.types";

// Portada Noticias: carrusel con IMAGEN que rota SOLO (pausa al pasar el mouse) los titulares relevantes
// (ES/EN según el idioma de la app), con badge de su fuente (procedencia). Clic → abre ESA nota dentro de
// Novedades (no lista, no navegador). onOpen recibe el sel auto-contenido de la noticia actual.
export function NoticiasWidget({ onOpen }: { onOpen?: (key: string) => void }) {
  const { t } = useI18n();
  const { items, loading, error, reload } = useNoticias();
  const [i, setI] = useState(0);
  const hover = useRef(false);
  useEffect(() => {
    if (items.length < 2) return;
    const id = setInterval(() => { if (!hover.current) setI((p) => (p + 1) % items.length); }, 5000);
    return () => clearInterval(id);
  }, [items.length]);
  if (loading) return <div className="col-span-2 h-48 animate-pulse rounded-2xl bg-secondary" />;
  if (error || !items.length) return (
    <div className="col-span-2 flex min-h-48 flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center">
      <p className="mb-3 text-sm text-muted-foreground">{t("nvNewsError")}</p>
      <button type="button" onClick={() => void reload()} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><RefreshCw className="h-4 w-4" />{t("nvReintentar")}</button>
    </div>
  );
  const n = items[i % items.length];
  if (!n) return null;
  const dots = Math.min(items.length, 12);
  return (
    <div className="relative col-span-2 overflow-hidden rounded-2xl shadow-lg" onMouseEnter={() => { hover.current = true; }} onMouseLeave={() => { hover.current = false; }}>
      <NovedadesPinButton pinKey={encodeNoticia(n)} />
      <button type="button" onClick={() => onOpen?.(encodeNoticia(n))} className="relative flex h-48 w-full flex-col justify-end p-5 text-left text-white">
        {n.image
          ? <img src={n.image} alt="" referrerPolicy="no-referrer" loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
          : <div className="absolute inset-0 bg-gradient-to-br from-rose-500 via-fuchsia-600 to-indigo-700" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
        <span className="relative flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide"><Newspaper className="h-4 w-4" />{t("nvNews")}</span>
        <p className="relative mt-2 line-clamp-2 font-display text-lg font-bold leading-snug">{n.title}</p>
        <span className="relative mt-2 w-fit rounded-full bg-white/25 px-2 py-0.5 text-xs font-semibold backdrop-blur">{n.source}</span>
        <div className="relative mt-3 flex gap-1">
          {Array.from({ length: dots }).map((_, k) => (<span key={k} className={`h-1 rounded-full transition-all ${k === i % dots ? "w-5 bg-white" : "w-1.5 bg-white/40"}`} />))}
        </div>
      </button>
    </div>
  );
}
