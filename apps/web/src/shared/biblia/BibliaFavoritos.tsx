import { Star, Trash2 } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useBibliaFavoritos } from "@shared/biblia/useBibliaFavoritos.hook";

// Pestaña Favoritos: lista los versículos que el usuario marcó (cita + texto), con quitar. Persisten en DB.
export function BibliaFavoritos() {
  const { t } = useI18n();
  const { favs, toggle } = useBibliaFavoritos();
  if (!favs.length) return <p className="py-10 text-center text-sm text-muted-foreground">{t("bibliaNoFavs")}</p>;
  return (
    <div className="space-y-2">
      {favs.map((f) => (
        <div key={f.ref} className="flex items-start gap-2 rounded-lg border border-border bg-secondary/40 p-3">
          <Star className="mt-0.5 h-4 w-4 shrink-0 text-primary" fill="currentColor" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-primary">{f.ref}</p>
            <p className="text-sm text-foreground">{f.snippet}</p>
          </div>
          <button type="button" onClick={() => void toggle(f.ref, f.snippet)} title={t("bibliaUnfav")}
            className="shrink-0 text-muted-foreground transition hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
        </div>
      ))}
    </div>
  );
}
