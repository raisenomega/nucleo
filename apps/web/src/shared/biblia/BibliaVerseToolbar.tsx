import { Star, Pin, Share2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { HILITES } from "@shared/biblia/biblia-colors";
import { useBibliaFavoritos } from "@shared/biblia/useBibliaFavoritos.hook";
import { useBibliaResaltados } from "@shared/biblia/useBibliaResaltados.hook";
import { useNovedadesPins } from "@shared/support/novedades/useNovedadesPins.hook";

// Mini-toolbar flotante del versículo (aparece al pasar el cursor). Resaltar (3 colores) · Favorito (estrella,
// reusa B2) · Pin (fija en Mis Novedades, reusa novedades_pins) · R-post (stub deshabilitado; sesión futura).
export function BibliaVerseToolbar({ refId, text }: { refId: string; text: string }) {
  const { t } = useI18n();
  const { isFav, toggle } = useBibliaFavoritos();
  const { colorOf, set, clear } = useBibliaResaltados();
  const { isPinned, toggle: togglePin } = useNovedadesPins();
  const active = colorOf(refId);
  const pinKey = `biblia:${refId}`;
  const fav = isFav(refId);
  const pinned = isPinned(pinKey);
  const ico = "rounded p-1 text-muted-foreground transition hover:bg-secondary hover:text-foreground";
  return (
    <span className="flex items-center gap-1 rounded-lg border border-border bg-card p-1 shadow-md">
      {HILITES.map((h) => (
        <button key={h.id} type="button" title={t("bibliaHilite")} aria-pressed={active === h.id}
          onClick={() => (active === h.id ? void clear(refId) : void set(refId, h.id, text))}
          className={`h-4 w-4 rounded-full ${h.dot} ${active === h.id ? "ring-2 ring-foreground ring-offset-1" : ""}`} />
      ))}
      <button type="button" onClick={() => void toggle(refId, text)} aria-pressed={fav} title={t(fav ? "bibliaUnfav" : "bibliaFav")}
        className={`${ico} ${fav ? "text-primary" : ""}`}><Star className="h-4 w-4" fill={fav ? "currentColor" : "none"} /></button>
      <button type="button" onClick={() => void togglePin(pinKey)} aria-pressed={pinned} title={t("bibliaPin")}
        className={`${ico} ${pinned ? "text-primary" : ""}`}><Pin className="h-4 w-4" fill={pinned ? "currentColor" : "none"} /></button>
      <button type="button" disabled title={t("bibliaRpostSoon")} className={`${ico} cursor-not-allowed opacity-40`}><Share2 className="h-4 w-4" /></button>
    </span>
  );
}
