import { ExternalLink, Newspaper, RefreshCw } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useNoticias } from "@shared/support/novedades/widgets/useNoticias.hook";
import { NovedadesPinButton } from "@shared/support/novedades/NovedadesPinButton";
import { encodeNoticia } from "@shared/support/novedades/widgets/noticias.types";

// Detalle Noticias (centro): la lista completa (12+) con fuente (procedencia) y enlace a la nota; pineable.
export function NoticiasList() {
  const { t } = useI18n();
  const { items, loading, error, reload } = useNoticias();
  if (loading) return <div className="space-y-2">{Array.from({ length: 6 }).map((_, k) => (<div key={k} className="h-16 animate-pulse rounded-xl bg-secondary" />))}</div>;
  if (error || !items.length) return (
    <div className="p-6 text-center">
      <p className="mb-3 text-sm text-muted-foreground">{t("nvNewsError")}</p>
      <button type="button" onClick={() => void reload()} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><RefreshCw className="h-4 w-4" />{t("nvReintentar")}</button>
    </div>
  );
  return (
    <div className="space-y-2">
      {items.map((n) => (
        <div key={n.id} className="relative rounded-xl border border-border bg-background p-3 pr-10">
          <NovedadesPinButton pinKey={encodeNoticia(n)} />
          <a href={n.url} target="_blank" rel="noopener noreferrer" className="block">
            <p className="line-clamp-2 text-sm font-semibold text-foreground">{n.title}</p>
            <div className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
              <Newspaper className="h-3.5 w-3.5 shrink-0 text-primary" />
              <span className="font-semibold">{n.source}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </div>
          </a>
        </div>
      ))}
    </div>
  );
}
