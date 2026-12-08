import { Star } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useBibliaFavoritos } from "@shared/biblia/useBibliaFavoritos.hook";
import type { BibleVerse } from "@shared/biblia/biblia-api";

// Un versículo + botón de favorito (estrella). La cita favorita se guarda en DB por referencia ("Juan 3:16")
// + el texto, para listarla en la pestaña Favoritos sin re-consultar la API. La estrella aparece al pasar
// el cursor; si ya es favorito queda fija y rellena.
export function BibliaVerse({ v }: { v: BibleVerse }) {
  const { t } = useI18n();
  const { isFav, toggle } = useBibliaFavoritos();
  const ref = `${v.book_name} ${v.chapter}:${v.verse}`;
  const on = isFav(ref);
  return (
    <p className="group flex gap-1.5 text-sm text-foreground">
      <sup className="mt-1 shrink-0 font-bold text-primary">{v.verse}</sup>
      <span className="flex-1">{v.text}</span>
      <button type="button" onClick={() => void toggle(ref, v.text)} title={t(on ? "bibliaUnfav" : "bibliaFav")} aria-pressed={on}
        className={`mt-0.5 shrink-0 ${on ? "text-primary" : "text-muted-foreground opacity-0 transition group-hover:opacity-100"}`}>
        <Star className="h-4 w-4" fill={on ? "currentColor" : "none"} />
      </button>
    </p>
  );
}
