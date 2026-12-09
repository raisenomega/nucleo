import { BookMarked, CloudSun, Newspaper, X } from "lucide-react";
import { useI18n, type TranslationKey } from "@shared/i18n";
import { useNovedadesPins } from "@shared/support/novedades/useNovedadesPins.hook";
import { decodeNoticia } from "@shared/support/novedades/widgets/noticias.types";
import { periodicoNombre } from "@shared/support/novedades/widgets/periodicos";
import { categoriaKey } from "@shared/support/novedades/widgets/categorias";

type T = (k: TranslationKey) => string;
function describe(p: string, t: T): { title: string; img?: string; Icon: typeof Newspaper } {
  if (p === "clima") return { title: t("nvClima"), Icon: CloudSun };
  if (p.startsWith("biblia:")) return { title: p.slice(7), Icon: BookMarked };
  if (p.startsWith("paper:")) return { title: periodicoNombre(p.slice(6)), Icon: Newspaper };
  if (p.startsWith("cat:")) return { title: t(categoriaKey(p.slice(4))), Icon: Newspaper };
  const n = decodeNoticia(p);
  return { title: n?.title ?? t("nvNews"), img: n?.image, Icon: Newspaper };
}

// Mis Novedades: todas las portadas que el usuario fijó, una por fila. Clic abre al lado · [x] la quita.
// No se muestran en el tablero principal: viven solo aquí.
export function MisPineadas({ onPick }: { onPick: (key: string) => void }) {
  const { t } = useI18n();
  const { pins, toggle } = useNovedadesPins();
  if (!pins.length) return <p className="m-auto max-w-xs p-6 text-center text-sm text-muted-foreground">{t("nvMyNewsEmpty")}</p>;
  return (
    <div className="space-y-2">
      {pins.map((p) => { const { title, img, Icon } = describe(p, t); return (
        <div key={p} className="flex items-center gap-2 rounded-xl border border-border bg-background p-2">
          <button type="button" onClick={() => onPick(p)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
            {img
              ? <img src={img} alt="" referrerPolicy="no-referrer" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
              : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-secondary"><Icon className="h-5 w-5 text-primary" /></span>}
            <span className="line-clamp-2 text-sm font-semibold text-foreground">{title}</span>
          </button>
          <button type="button" onClick={() => void toggle(p)} title={t("nvUnpin")} aria-label={t("nvUnpin")}
            className="shrink-0 rounded-lg p-1.5 text-muted-foreground transition hover:bg-secondary hover:text-foreground"><X className="h-4 w-4" /></button>
        </div>
      ); })}
    </div>
  );
}
