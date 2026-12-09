import { BookMarked, Newspaper } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useNovedadesPins } from "@shared/support/novedades/useNovedadesPins.hook";
import { decodeNoticia } from "@shared/support/novedades/widgets/noticias.types";

// Mis fijados: portadas que el usuario pineó (biblia/noticia) para renderizar en el stage. Sin fijados → nada.
export function PinsStrip({ onPick }: { onPick: (key: string) => void }) {
  const { t } = useI18n();
  const { pins } = useNovedadesPins();
  const biblia = pins.filter((p) => p.startsWith("biblia:"));
  const noticia = pins.filter((p) => p.startsWith("noticia:"));
  if (!biblia.length && !noticia.length) return null;
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{t("nvMyNews")}</p>
      {biblia.map((p) => (
        <button key={p} type="button" onClick={() => onPick(p)}
          className="flex w-full items-center gap-2 rounded-xl border border-border bg-background p-3 text-left text-sm font-semibold text-foreground transition hover:border-primary">
          <BookMarked className="h-4 w-4 shrink-0 text-primary" />{p.slice(7)}
        </button>
      ))}
      {noticia.map((p) => { const n = decodeNoticia(p); return (
        <button key={p} type="button" onClick={() => onPick(p)}
          className="flex w-full items-center gap-3 overflow-hidden rounded-xl border border-border bg-background p-2 text-left transition hover:border-primary">
          {n?.image
            ? <img src={n.image} alt="" referrerPolicy="no-referrer" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
            : <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-secondary"><Newspaper className="h-5 w-5 text-primary" /></span>}
          <span className="line-clamp-2 text-sm font-semibold text-foreground">{n?.title ?? t("nvNews")}</span>
        </button>
      ); })}
    </div>
  );
}
