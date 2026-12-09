import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useI18n } from "@shared/i18n";
import { useNoticias } from "@shared/support/novedades/widgets/useNoticias.hook";
import { encodeNoticia } from "@shared/support/novedades/widgets/noticias.types";
import { NoticiaPinView } from "@shared/support/novedades/widgets/NoticiaPinView";

// Detalle de un periódico local: carrusel de 3 noticias distintas (rota solo, puntos clicables). Cada una se
// lee dentro de Novedades (foto + titular + resumen + enlace opcional). Todo del RSS legal del medio.
export function PaperCarousel({ paperId, category }: { paperId?: string; category?: string }) {
  const { t } = useI18n();
  const { items, loading, error, reload } = useNoticias(paperId, category);
  const three = items.slice(0, 3);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (three.length < 2) return;
    const id = setInterval(() => setI((p) => (p + 1) % three.length), 7000);
    return () => clearInterval(id);
  }, [three.length]);
  if (loading) return <div className="h-64 animate-pulse rounded-2xl bg-secondary" />;
  if (error || !three.length) return (
    <div className="p-6 text-center">
      <p className="mb-3 text-sm text-muted-foreground">{t("nvNewsError")}</p>
      <button type="button" onClick={() => void reload()} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><RefreshCw className="h-4 w-4" />{t("nvReintentar")}</button>
    </div>
  );
  const n = three[i % three.length];
  if (!n) return null;
  return (
    <div>
      <NoticiaPinView pinKey={encodeNoticia(n)} />
      <div className="mt-4 flex justify-center gap-1.5">
        {three.map((_, k) => (<button key={k} type="button" onClick={() => setI(k)} aria-label={`${k + 1}`} className={`h-2 rounded-full transition-all ${k === i % three.length ? "w-6 bg-primary" : "w-2 bg-border"}`} />))}
      </div>
    </div>
  );
}
