import { useBibliaResaltados } from "@shared/biblia/useBibliaResaltados.hook";
import { hiliteBg } from "@shared/biblia/biblia-colors";
import { BibliaVerseToolbar } from "@shared/biblia/BibliaVerseToolbar";
import type { BibleVerse } from "@shared/biblia/biblia-api";

// Un versículo con su resaltado (color de fondo si está resaltado) y, al pasar el cursor, un mini-toolbar
// flotante encima (resaltar/favorito/pin/R-post). El resaltado persiste en DB por referencia ("Juan 3:16").
export function BibliaVerse({ v }: { v: BibleVerse }) {
  const { colorOf } = useBibliaResaltados();
  const refId = `${v.book_name} ${v.chapter}:${v.verse}`;
  const bg = hiliteBg(colorOf(refId));
  return (
    <div data-ref={refId} className="group relative">
      <p className={`flex gap-1.5 rounded px-1 text-sm text-foreground ${bg}`}>
        <sup className="mt-1 shrink-0 font-bold text-primary">{v.verse}</sup>
        <span className="flex-1">{v.text}</span>
      </p>
      <span className="pointer-events-none absolute right-0 top-0 z-10 -translate-y-full opacity-0 transition group-hover:pointer-events-auto group-hover:opacity-100">
        <BibliaVerseToolbar refId={refId} text={v.text} />
      </span>
    </div>
  );
}
