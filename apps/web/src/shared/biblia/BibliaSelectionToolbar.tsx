import { Star, Share2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { HILITES } from "@shared/biblia/biblia-colors";
import { useBibliaFavoritos } from "@shared/biblia/useBibliaFavoritos.hook";
import { useBibliaResaltados } from "@shared/biblia/useBibliaResaltados.hook";
import type { VerseSelection } from "@shared/biblia/useTextSelection.hook";

// Toolbar flotante sobre una selección de texto (snap a versículo): aplica a TODOS los versículos que la
// selección toca. Resaltar (3 colores) · Favorito · R-post (stub). Se posiciona fixed encima de la selección.
export function BibliaSelectionToolbar({ sel, onDone }: { sel: VerseSelection; onDone: () => void }) {
  const { t } = useI18n();
  const { toggle } = useBibliaFavoritos();
  const { set } = useBibliaResaltados();
  const ico = "rounded p-1 text-muted-foreground transition hover:bg-secondary hover:text-foreground";
  const paint = (color: string) => { sel.refs.forEach((r) => void set(r, color, sel.text)); onDone(); };
  const fav = () => { sel.refs.forEach((r) => void toggle(r, sel.text)); onDone(); };
  return (
    <span style={{ top: sel.top, left: sel.left }}
      className="fixed z-50 flex -translate-x-1/2 -translate-y-full items-center gap-1 rounded-lg border border-border bg-card p-1 shadow-md">
      {HILITES.map((h) => (
        <button key={h.id} type="button" title={t("bibliaHilite")} onMouseDown={(e) => e.preventDefault()}
          onClick={() => paint(h.id)} className={`h-4 w-4 rounded-full ${h.dot}`} />
      ))}
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={fav} title={t("bibliaFav")} className={ico}>
        <Star className="h-4 w-4" />
      </button>
      <button type="button" disabled title={t("bibliaRpostSoon")} className={`${ico} cursor-not-allowed opacity-40`}>
        <Share2 className="h-4 w-4" />
      </button>
    </span>
  );
}
