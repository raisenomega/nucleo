import { ExternalLink, Newspaper } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { decodeNoticia } from "@shared/support/novedades/widgets/noticias.types";

// Render de UNA noticia pineada (auto-contenida en el pin_key). Titular + fuente (procedencia) + enlace.
export function NoticiaPinView({ pinKey }: { pinKey: string }) {
  const { t } = useI18n();
  const n = decodeNoticia(pinKey);
  if (!n) return <p className="p-4 text-sm text-muted-foreground">{t("nvNewsError")}</p>;
  return (
    <a href={n.url} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-border bg-background p-4 transition hover:border-primary">
      <p className="font-display text-base font-bold leading-snug text-foreground">{n.title}</p>
      <div className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
        <Newspaper className="h-4 w-4 shrink-0 text-primary" />
        <span className="font-semibold">{n.source}</span>
        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
      </div>
    </a>
  );
}
