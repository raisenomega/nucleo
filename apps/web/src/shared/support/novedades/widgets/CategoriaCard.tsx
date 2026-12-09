import { useI18n } from "@shared/i18n";
import { useNoticias } from "@shared/support/novedades/widgets/useNoticias.hook";
import { NovedadesPinButton } from "@shared/support/novedades/NovedadesPinButton";
import { encodeNoticia } from "@shared/support/novedades/widgets/noticias.types";
import type { Categoria } from "@shared/support/novedades/widgets/categorias";

// Una card vertical (póster Netflix) = una categoría en vivo: foto + titular del reportaje más reciente + pin.
// Clic → abre el carrusel de esa categoría a la derecha.
function CategoriaLive({ cat, onPick }: { cat: Categoria; onPick: (key: string) => void }) {
  const { t } = useI18n();
  const { Icon } = cat;
  const { items, loading } = useNoticias(undefined, cat.id);
  const n = items[0];
  if (loading) return <div className="aspect-[2/3] animate-pulse rounded-2xl bg-secondary" />;
  return (
    <div className="relative">
      {n && <NovedadesPinButton pinKey={encodeNoticia(n)} />}
      <button type="button" onClick={() => onPick(`cat:${cat.id}`)}
        className="group relative flex aspect-[2/3] w-full flex-col justify-end overflow-hidden rounded-2xl text-left text-white shadow-lg">
        {n?.image
          ? <img src={n.image} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover transition group-hover:scale-105" />
          : <div className="absolute inset-0 bg-gradient-to-br from-rose-500 via-fuchsia-600 to-indigo-700" />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
        <span className="relative flex items-center gap-1.5 px-3 text-[11px] font-bold uppercase tracking-wide"><Icon className="h-3.5 w-3.5" />{t(cat.key)}</span>
        <p className="relative mt-1 line-clamp-3 px-3 pb-3 font-display text-sm font-bold leading-tight">{n?.title ?? t(cat.key)}</p>
      </button>
    </div>
  );
}

// Esqueleto (aún sin feed): póster "Próximamente" no clicable, mismo tamaño que las en vivo.
export function CategoriaCard({ cat, onPick }: { cat: Categoria; onPick: (key: string) => void }) {
  const { t } = useI18n();
  const { Icon } = cat;
  if (cat.live) return <CategoriaLive cat={cat} onPick={onPick} />;
  return (
    <div className="flex aspect-[2/3] flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-secondary p-3 text-center">
      <Icon className="h-6 w-6 text-primary" />
      <span className="text-sm font-bold text-foreground">{t(cat.key)}</span>
      <span className="text-[10px] text-muted-foreground">{t("nvSoon")}</span>
    </div>
  );
}
