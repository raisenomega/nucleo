import { useI18n } from "@shared/i18n";
import { useNoticias } from "@shared/support/novedades/widgets/useNoticias.hook";
import type { Categoria } from "@shared/support/novedades/widgets/categorias";

// Póster de novedad (DS R1, solo visual — no clicable): foto + titular en vivo de la categoría. Reusa el feed del Hub.
export function PortalNovedadesCard({ cat }: { cat: Categoria }) {
  const { t } = useI18n();
  const { Icon } = cat;
  const { items, loading } = useNoticias(undefined, cat.id);
  const n = items[0];
  if (loading) return <div className="aspect-[2/3] w-36 shrink-0 snap-start animate-pulse rounded-2xl bg-secondary" />;
  return (
    <div className="relative flex aspect-[2/3] w-36 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-2xl text-white shadow-lg">
      {n?.image
        ? <img src={n.image} alt="" referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
        : <div className="absolute inset-0 bg-gradient-to-br from-rose-500 via-fuchsia-600 to-indigo-700" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
      <span className="relative flex items-center gap-1.5 px-3 text-[11px] font-bold uppercase tracking-wide"><Icon className="h-3.5 w-3.5" />{t(cat.key)}</span>
      <p className="relative mt-1 line-clamp-3 px-3 pb-3 font-display text-sm font-bold leading-tight">{n?.title ?? t(cat.key)}</p>
    </div>
  );
}
