import { ExternalLink, Newspaper, Pin, PinOff } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useNovedadesPins } from "@shared/support/novedades/useNovedadesPins.hook";
import { decodeNoticia } from "@shared/support/novedades/widgets/noticias.types";

// Nota abierta DENTRO de Novedades (auto-contenida en el sel/pin_key): imagen de portada + titular + fuente
// (procedencia) + resumen corto + pin de ESTA nota. "Abrir la nota" es un enlace opcional a la fuente.
export function NoticiaPinView({ pinKey }: { pinKey: string }) {
  const { t } = useI18n();
  const { isPinned, toggle } = useNovedadesPins();
  const n = decodeNoticia(pinKey);
  if (!n) return <p className="p-4 text-sm text-muted-foreground">{t("nvNewsError")}</p>;
  const on = isPinned(pinKey);
  return (
    <article className="mx-auto max-w-2xl">
      {n.image && <img src={n.image} alt="" referrerPolicy="no-referrer" className="mb-4 max-h-[65vh] w-full rounded-xl object-contain" />}
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-sm text-primary"><Newspaper className="h-4 w-4 shrink-0" /><span className="font-semibold">{n.source}</span></div>
        <button type="button" onClick={() => void toggle(pinKey)} title={t(on ? "nvUnpin" : "nvPin")} aria-pressed={on} className="shrink-0 rounded-lg border border-border p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground">{on ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}</button>
      </div>
      <h2 className="font-display text-2xl font-bold leading-tight text-foreground">{n.title}</h2>
      {n.summary && <p className="mt-3 text-base leading-relaxed text-muted-foreground">{n.summary}</p>}
      <a href={n.url} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition hover:underline">
        {t("nvOpenSource")}<ExternalLink className="h-3.5 w-3.5 shrink-0" />
      </a>
    </article>
  );
}
